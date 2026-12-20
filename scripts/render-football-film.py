"""Render the original football proof with NumPy, SciPy and FFmpeg.
Run from the repo root: python scripts/render-football-film.py /path/to/ffmpeg
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.spatial import ConvexHull
from scipy.spatial.transform import Rotation

FPS = 24
DURATION = 8
INK = np.array([10, 15, 25], dtype=np.float32)


def panel_geometry():
    """Truncate the edges of an icosahedron to obtain 12 pentagons and 20 hexagons."""
    phi = (1 + np.sqrt(5)) / 2
    ico = np.array([(0, a, b * phi) for a in (-1, 1) for b in (-1, 1)])
    ico = np.concatenate([ico, np.roll(ico, 1, axis=1), np.roll(ico, 2, axis=1)])
    edges = [(a, b) for a in ico for b in ico if np.isclose(np.linalg.norm(a - b), 2)]
    hull = ConvexHull(np.array([(2 * a + b) / 3 for a, b in edges]))
    planes = np.unique(np.round(hull.equations, 6), axis=0)
    return (planes[:, :3] / -planes[:, 3, None]).astype(np.float32), (planes[:, 3] < -1.53)


def smooth(a, b, t):
    u = np.clip((t - a) / (b - a), 0, 1)
    return u * u * (3 - 2 * u)


def render(ffmpeg, name, w, h, portrait=False):
    y, x = np.mgrid[:h, :w].astype(np.float32) / h
    aspect = w / h
    center_x = aspect * (0.54 if portrait else 0.75)
    center_y = 0.36 if portrait else 0.53
    backdrop = np.broadcast_to(INK, (h, w, 3)).copy()
    aura = np.exp(-((x - center_x) ** 2 / 0.3 + (y - center_y) ** 2 / 0.16))
    backdrop += aura[..., None] * np.array([12, 23, 39])
    horizon = np.exp(-((y - 0.77) / 0.09) ** 2) * np.exp(-((x - center_x) / 0.51) ** 2)
    backdrop += horizon[..., None] * np.array([7, 13, 19])
    planes, pentagon = panel_geometry()
    destination = Path('public') / name
    command = [ffmpeg, '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo',
               '-pixel_format', 'rgb24', '-video_size', f'{w}x{h}', '-framerate', str(FPS),
               '-i', '-', '-an', '-c:v', 'libx264', '-crf', '24', '-pix_fmt', 'yuv420p',
               '-movflags', '+faststart', str(destination)]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        for frame in range(FPS * DURATION):
            t = frame / FPS
            approach = smooth(0.15, 2.3, t)
            macro = smooth(3.5, 4.9, t)
            r = (0.215 if portrait else 0.285) * (1 + 0.42 * macro)
            cx = center_x + (1 - approach) * aspect * 0.43 + macro * aspect * 0.035
            nx, ny = (x - cx) / r, (center_y - y) / r
            rr = nx * nx + ny * ny
            mask = rr < 1
            n = np.stack([nx[mask], ny[mask], np.sqrt(1 - rr[mask])], axis=-1)
            angle = 0.65 + 2.3 * approach + 0.28 * t
            model = n @ Rotation.from_euler('yx', [angle, -0.27]).as_matrix().astype(np.float32)
            best = np.full(len(n), -np.inf, dtype=np.float32)
            second = best.copy()
            panel = np.zeros(len(n), dtype=np.int32)
            for i, (a, b, c) in enumerate(planes):
                score = model[:, 0] * a + model[:, 1] * b + model[:, 2] * c
                wins = score > best
                second = np.where(wins, best, np.maximum(second, score))
                best = np.maximum(best, score)
                panel[wins] = i
            seam = np.clip((best - second) / (0.009 if macro > 0.5 else 0.006), 0, 1)
            grain = np.sin(model[:, 0] * 266 + 2 * np.sin(model[:, 2] * 117)) * np.sin(model[:, 1] * 252)
            base = np.where(pentagon[panel, None], [31, 48, 67], [224, 231, 230]).astype(np.float32)
            base *= (0.46 + 0.54 * seam[:, None]) * (1 + grain[:, None] * 0.047)
            lx = -0.82 + 1.27 * smooth(0.15, 6.6, t)
            key = np.maximum(0, lx * n[:, 0] + 0.52 * n[:, 1] + 0.64 * n[:, 2])
            rim = np.maximum(0, 0.83 * n[:, 0] + 0.35 * n[:, 1] - 0.21 * n[:, 2]) ** 2
            glint = np.maximum(0, lx * 0.53 * n[:, 0] + 0.31 * n[:, 1] + 0.9 * n[:, 2]) ** 20
            light = smooth(0, 1.55, t) * (1 - smooth(6.7, 7.96, t))
            surface = INK + light * (base * (0.2 + 0.79 * key[:, None]) + rim[:, None] * [24, 64, 120] + glint[:, None] * [28, 33, 36])
            image = backdrop.copy()
            edge = np.clip((1 - rr[mask]) * r * h * 0.5, 0, 1) * light
            image[mask] = surface * edge[:, None] + image[mask] * (1 - edge[:, None])
            encoder.stdin.write(np.clip(image, 0, 255).astype(np.uint8).tobytes())
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('FFmpeg encoding failed')


if __name__ == '__main__':
    ffmpeg = sys.argv[1] if len(sys.argv) > 1 else 'ffmpeg'
    render(ffmpeg, 'yoza-football-film.mp4', 960, 540)
    render(ffmpeg, 'yoza-football-film-mobile.mp4', 480, 640, portrait=True)
