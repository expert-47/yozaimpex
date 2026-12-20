"""Composite the approved 3D football opening and the remaining campaign shots."""
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

FPS = 24
ROOT = Path('public')
ASSETS = Path('scripts/campaign-assets')
INK = np.array([10, 15, 25], dtype=np.float32)
SPORTS = ('gloves', 'cricket', 'hockey', 'team-balls')


def ease(t):
    x = max(0, min(1, t))
    return x * x * (3 - 2 * x)


def asset(label):
    rgb = np.asarray(Image.open(ASSETS / f'{label}.jpg').convert('RGB')).astype(np.float32)
    green = rgb[:, :, 1] - np.maximum(rgb[:, :, 0], rgb[:, :, 2])
    alpha = np.clip(1 - (green - 12) / 46, 0, 1)
    rgb[:, :, 1] -= np.maximum(green - 7, 0) * (1 - alpha)
    rgba = Image.fromarray(np.dstack((np.clip(rgb, 0, 255), alpha * 255)).astype(np.uint8))
    return rgba.crop(rgba.getbbox())


def cricket_ball():
    ball = Image.new('RGBA', (108, 108))
    p = ImageDraw.Draw(ball)
    for radius in range(51, 0, -1):
        light = (52 - radius) / 52
        p.ellipse((54-radius, 54-radius, 54+radius, 54+radius), fill=(int(88+97*light), int(15+32*light), int(25+36*light), 255))
    p.arc((27, 7, 82, 101), 80, 265, fill=(235, 210, 182), width=2)
    p.arc((31, 7, 86, 101), 80, 265, fill=(217, 190, 168), width=2)
    return ball


def layer(canvas, source, x, y, size, angle=0, light=1):
    ratio = size / max(source.size)
    tile = source.resize(tuple(max(1, round(n * ratio)) for n in source.size), Image.Resampling.LANCZOS)
    tile = tile.rotate(angle, Image.Resampling.BICUBIC, expand=True)
    if light < 1:
        tile.putalpha(tile.getchannel('A').point(lambda a: round(a * light)))
    canvas.alpha_composite(tile, (round(x - tile.width / 2), round(y - tile.height / 2)))


def render(ffmpeg, w, h, portrait, assets):
    suffix = '-mobile' if portrait else ''
    cx, cy = (0.53, 0.35) if portrait else (0.75, 0.51)
    y, x = np.mgrid[:h, :w].astype(np.float32)
    x, y = x / w, y / h
    aura = np.exp(-(((x - cx) / 0.28) ** 2 + ((y - cy) / 0.37) ** 2))
    beam = np.exp(-((y - cy + 0.35 * (x - cx)) / 0.067) ** 2) * aura
    ground = np.exp(-(((x - cx) / 0.25) ** 2 + ((y - cy - 0.27) / 0.04) ** 2))
    ball = cricket_ball()
    codec = ['-an', '-c:v', 'libx264', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart']
    lead = [ffmpeg, '-hide_banner', '-loglevel', 'error', '-y']
    with tempfile.TemporaryDirectory() as tmp:
        tail = str(Path(tmp) / 'tail.mp4')
        with subprocess.Popen(lead + ['-f', 'rawvideo', '-pixel_format', 'rgb24', '-video_size', f'{w}x{h}', '-framerate', str(FPS), '-i', '-'] + codec + [tail], stdin=subprocess.PIPE) as proc:
            for frame in range(16 * FPS):
                shot = min(frame // (3 * FPS), 4)
                t = frame / FPS - shot * 3
                length = 4 if shot == 4 else 3
                light = ease(t / 0.45) * ease((length - t) / 0.42)
                settle = ease(t / 1.22)
                base = INK + light * (aura[..., None] * [10, 18, 32] + beam[..., None] * [4, 10, 18] + ground[..., None] * [8, 13, 18])
                canvas = Image.fromarray(base.astype(np.uint8)).convert('RGBA')
                if shot < 4:
                    label = SPORTS[shot]
                    dx, dy, turn = [(0.08, .16, -18), (.18, .05, 12), (.22, -.14, 29), (-.14, .13, -9)][shot]
                    unit = min(w, h)
                    layer(canvas, assets[label], w * (cx + dx * (1-settle)), h * (cy + dy * (1-settle)), unit * (.69 if portrait else .72), turn * (1-settle), light)
                    if shot == 1:
                        roll = ease((t - .3) / 1.2)
                        layer(canvas, ball, w * (cx - .28 + .13 * roll), h * (cy + .23), unit * .106, -290 * roll, light)
                else:
                    desktop = [(.60,.38), (.75,.36), (.86,.43), (.76,.69)]
                    mobile = [(.32,.25), (.67,.25), (.32,.48), (.68,.48)]
                    for i, (px, py) in enumerate(mobile if portrait else desktop):
                        arrival = ease((t - i * .14) / .83)
                        layer(canvas, assets[SPORTS[i]], w * px, h * (py + (1-arrival) * .09), min(w,h) * (.38 if portrait else .36), 0, light * arrival)
                proc.stdin.write(canvas.convert('RGB').tobytes())
            proc.stdin.close()
            if proc.wait():
                raise RuntimeError('FFmpeg shot encoding failed')
        subprocess.run(lead + ['-i', str(ROOT / f'yoza-football-film{suffix}.mp4'), '-i', tail,
                               '-filter_complex', '[0:v][1:v]concat=n=2:v=1:a=0[out]', '-map','[out]'] + codec +
                       [str(ROOT / f'yoza-multisport-film{suffix}.mp4')], check=True)


if __name__ == '__main__':
    ffmpeg = sys.argv[1] if len(sys.argv) > 1 else 'ffmpeg'
    equipment = {label: asset(label) for label in SPORTS}
    render(ffmpeg, 960, 540, False, equipment)
    render(ffmpeg, 480, 640, True, equipment)
