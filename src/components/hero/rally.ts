import { gsap } from "gsap";

/** Natural sizes of the sprites in /public/hero (only the ratio matters). */
const SIZE = {
  gloves: [900, 857], kit: [569, 900], bat: [376, 900], stick: [900, 841], hball: [151, 152],
  balls: [900, 641], soccer: [521, 521], basket: [553, 553], cball: [300, 300],
} as const;
type Name = keyof typeof SIZE;

const CAPTIONS: [number, string][] = [
  [0, "Rule the crease."], [2.45, "Own the save."], [4.7, "Strike first."],
  [6.35, "Bring the game."], [8.4, "One brand. More ways to play."],
];
/** A still frame of the finale, used when motion is turned off. */
const STILL_AT = 10.4;

export type Rally = { play(): void; pause(): void; still(): void; destroy(): void };

/**
 * The hero "rally": one 12s loop in which the bat, gloves, stick and balls play
 * off each other. Everything is drawn inside `root` on a 1000×1000 stage that
 * is scaled to the free space beside (or above) the headline.
 */
export async function createRally(
  root: HTMLElement,
  css: Record<string, string>,
  onCaption: (text: string) => void,
): Promise<Rally> {
  const el = <K extends keyof HTMLElementTagNameMap>(parent: Element, name: string, tag: K) => {
    const node = document.createElement(tag);
    node.className = name.split(" ").map((n) => css[n]).join(" ");
    parent.appendChild(node);
    return node;
  };

  const scene = el(root, "scene", "div");
  const beams = [el(scene, "beam", "div"), el(scene, "beam", "div")];
  el(scene, "floor", "div");
  const zone = el(scene, "zone", "div");
  const shake = el(zone, "shake", "div");
  el(shake, "glow", "div");
  const ring = el(shake, "ring", "div");
  const flash = el(scene, "flash", "div");
  const canvas = el(scene, "sparks", "canvas");
  const context = canvas.getContext("2d");

  const images: HTMLImageElement[] = [];
  // Phones get shorter swings and smaller close-ups so nothing leaves the frame.
  const phone = window.matchMedia("(max-width: 699px)").matches;
  const pose = phone
    ? { batX: 640, batY: 260, batW: 215, windUp: 70, follow: -60, ballX: 660, ballY: 715, zoom: 6, soccerZoom: 2.8, stickW: 580, stickX: 250, stickY: 230, stickUp: 56 }
    : { batX: 520, batY: 130, batW: 268, windUp: 95, follow: -105, ballX: 545, ballY: 650, zoom: 9, soccerZoom: 3.6, stickW: 720, stickX: 120, stickY: 110, stickUp: 72 };
  const tl = gsap.timeline({ paused: true });

  function sprite(name: Name, width: number, ax = 0.5, ay = 0.5, z = 2, cls = "sprite") {
    const img = el(shake, cls, "img");
    img.src = `/hero/${name}.webp`;
    img.alt = "";
    const height = (width * SIZE[name][1]) / SIZE[name][0];
    img.style.cssText = `width:${width}px;left:${-width * ax}px;top:${-height * ay}px;z-index:${z};transform-origin:${ax * 100}% ${ay * 100}%`;
    gsap.set(img, { autoAlpha: 0 });
    images.push(img);
    return img;
  }

  /** Move a ball and drag four fading copies behind it. */
  function fly(main: Element, name: Name, width: number, from: gsap.TweenVars, to: gsap.TweenVars, at: number, duration: number, ease = "power2.in") {
    tl.fromTo(main, { autoAlpha: 1, ...from }, { ...to, duration, ease, immediateRender: false }, at);
    for (let k = 1; k <= 4; k++) {
      const ghost = sprite(name, width, 0.5, 0.5, 1, "sprite ghost");
      tl.fromTo(ghost, { autoAlpha: 0.34 - k * 0.07, ...from }, { ...to, duration, ease, immediateRender: false }, at + k * 0.035)
        .set(ghost, { autoAlpha: 0 }, at + duration + k * 0.035);
    }
  }

  const impacts: [number, number, number][] = [];
  function hit(at: number, x: number, y: number) {
    impacts.push([at, x, y]);
    tl.fromTo(ring, { x, y, scale: 0.2, opacity: 1 }, { scale: 4, opacity: 0, duration: 0.55, ease: "expo.out", immediateRender: false }, at)
      .fromTo(flash, { opacity: 0.18 }, { opacity: 0, duration: 0.22, immediateRender: false }, at)
      .fromTo(shake, { x: -28, y: 18 }, { x: 0, y: 0, duration: 0.45, ease: "elastic.out(1,.25)", immediateRender: false }, at);
  }

  root.style.setProperty("--c", "#ffb547");
  const color = (at: number, value: string) => tl.to(root, { "--c": value, duration: 0.4 }, at);

  // 1. Cricket: the bat strikes the ball at the camera.
  const bat = sprite("bat", pose.batW, 0.93, 0.02, 3);
  const cricketBall = sprite("cball", 130, 0.5, 0.5, 4);
  tl.fromTo(bat, { autoAlpha: 1, x: pose.batX, y: -700, rotation: 40 }, { y: pose.batY, rotation: pose.windUp, duration: 0.9, ease: "back.out(1.4)" }, 0.1)
    .to(bat, { rotation: pose.windUp + 10, duration: 0.4, ease: "sine.inOut" }, 1.05)
    .to(bat, { rotation: -18.7, duration: 0.25, ease: "power3.in" }, 1.45)
    .to(bat, { rotation: pose.follow, duration: 0.4, ease: "power3.out" }, 1.7)
    .to(bat, { y: -800, autoAlpha: 0, duration: 0.5, ease: "power2.in" }, 2.15);
  fly(cricketBall, "cball", 130, { x: 1150, y: 250, scale: 0.35, rotation: 0 }, { x: pose.ballX, y: pose.ballY, scale: 1, rotation: -720 }, 0.6, 1.1, "power1.in");
  hit(1.7, pose.ballX, pose.ballY);
  fly(cricketBall, "cball", 130, { x: pose.ballX, y: pose.ballY, scale: 1 }, { x: 500, y: 500, scale: pose.zoom, rotation: 200 }, 1.7, 0.75);
  tl.set(cricketBall, { autoAlpha: 0 }, 2.48);

  // 2. Football: the ball comes back out of the camera into the gloves.
  color(2.4, "#9dff3c");
  const soccer = sprite("soccer", 330, 0.5, 0.5, 4);
  const gloves = sprite("gloves", 760, 0.5, 0.5, 3);
  tl.fromTo(soccer, { autoAlpha: 1, x: 500, y: 500, scale: pose.soccerZoom, rotation: 0 }, { scale: 0.8, y: 330, rotation: -300, duration: 1, ease: "power3.out", immediateRender: false }, 2.48)
    .fromTo(gloves, { autoAlpha: 1, x: 500, y: 1500, scale: 0.85, rotation: -8 }, { y: 680, rotation: 0, duration: 0.8, ease: "back.out(1.5)", immediateRender: false }, 2.75)
    .to(soccer, { y: 520, scale: 1, duration: 0.22, ease: "power3.in" }, 3.5);
  hit(3.72, 500, 520);
  tl.fromTo(gloves, { scale: 1.06 }, { scale: 0.85, duration: 0.5, ease: "elastic.out(1,.4)", immediateRender: false }, 3.72)
    .to([soccer, gloves], { rotation: "+=8", duration: 0.5, ease: "sine.inOut" }, 4)
    .to(gloves, { y: 1600, autoAlpha: 0, duration: 0.45, ease: "back.in(1.4)" }, 4.55);
  fly(soccer, "soccer", 330, { x: 500, y: 520, scale: 1 }, { x: 1500, y: 100, scale: 0.5, rotation: 500 }, 4.55, 0.45);
  tl.set(soccer, { autoAlpha: 0 }, 5.02);

  // 3. Hockey: the stick sweeps and strikes.
  color(4.6, "#35c8ff");
  const stick = sprite("stick", pose.stickW, 0.03, 0.03, 3);
  const hockeyBall = sprite("hball", 125, 0.5, 0.5, 4);
  fly(hockeyBall, "hball", 125, { x: 760, y: -150, scale: 1 }, { x: 775, y: 725, scale: 1 }, 4.75, 0.6, "bounce.out");
  tl.fromTo(stick, { autoAlpha: 1, x: -700, y: -200, rotation: 20 }, { x: pose.stickX, y: pose.stickY, rotation: 30, duration: 0.65, ease: "power3.out", immediateRender: false }, 4.8)
    .to(stick, { rotation: pose.stickUp, duration: 0.4, ease: "power2.inOut" }, 5.5)
    .to(stick, { rotation: 0, duration: 0.18, ease: "power3.in" }, 5.95)
    .to(stick, { rotation: -34, duration: 0.35, ease: "power3.out" }, 6.13);
  hit(6.13, 760, 725);
  fly(hockeyBall, "hball", 125, { x: 775, y: 725 }, { x: 1600, y: 150, rotation: 900 }, 6.13, 0.4, "power1.out");
  tl.set(hockeyBall, { autoAlpha: 0 }, 6.55).to(stick, { x: -900, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, 6.5);

  // 4. Team balls drop in, bounce and burst into a group.
  color(6.4, "#ff7a2f");
  const basket = sprite("basket", 330, 0.5, 0.5, 3);
  const group = sprite("balls", 720, 0.5, 0.5, 2);
  const second = sprite("soccer", 270, 0.5, 0.5, 4);
  fly(basket, "basket", 330, { x: -300, y: 100, rotation: 0 }, { x: 300, y: 650, rotation: 540 }, 6.35, 0.9, "bounce.out");
  fly(second, "soccer", 270, { x: 1350, y: 0, rotation: 0 }, { x: 720, y: 690, rotation: -480 }, 6.6, 0.95, "bounce.out");
  tl.fromTo(group, { autoAlpha: 0, x: 500, y: 480, scale: 0.2 }, { autoAlpha: 1, scale: 0.9, duration: 0.8, ease: "back.out(1.6)", immediateRender: false }, 7.1)
    .to(basket, { x: 180, y: 760, scale: 0.75, duration: 0.5, ease: "power2.inOut" }, 7.6)
    .to(second, { x: 830, y: 770, scale: 0.75, duration: 0.5, ease: "power2.inOut" }, 7.6)
    .to([group, basket, second], { scale: 0, x: 500, y: 500, autoAlpha: 0, duration: 0.3, ease: "back.in(1.6)" }, 8.2);
  hit(7.15, 500, 500);

  // 5. Finale: the whole range assembles.
  color(8.4, "#d6ff3f");
  const finale: [Name, number, number, number, number][] = [
    ["gloves", 430, 250, 330, -12], ["kit", 270, 700, 340, 8], ["stick", 480, 290, 720, 0], ["balls", 500, 690, 740, 0],
  ];
  finale.forEach(([name, width, x, y, rotation], i) => {
    const item = sprite(name, width, 0.5, 0.5, 3 + i);
    tl.fromTo(item, { autoAlpha: 0, x: 500, y: 500, scale: 3, rotation: rotation + 90 }, { autoAlpha: 1, x, y, scale: 1, rotation, duration: 0.8, ease: "expo.out", immediateRender: false }, 8.5 + i * 0.14)
      .to(item, { y: y - 26, duration: 0.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 9.65 + i * 0.05)
      .to(item, { x: 500, y: 500, scale: 0, rotation: rotation - 180, autoAlpha: 0, duration: 0.45, ease: "back.in(1.5)" }, 11.5);
  });
  hit(9.15, 500, 500);
  tl.to({}, { duration: 0.05 }, 11.95);

  // Canvas layer (dust and sparks) and layout.
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dust = Array.from({ length: 70 }, () => [random(), random(), random() * 2 + 0.5, random() * 30 + 8, random() * 6]);
  const sparks = Array.from({ length: 46 }, () => [random() * 6.283, random() * 900 + 250, random() * 5 + 2]);
  let width = 0, height = 0, scale = 1, left = 0, top = 0, caption = "";

  function draw() {
    const t = tl.time();
    beams.forEach((beam, i) => (beam.style.transform = `rotate(${Math.sin(t * 1.047 + i * 3) * 22}deg)`));
    const line = CAPTIONS.reduce((current, [at, text]) => (t >= at ? text : current), "");
    if (line !== caption) onCaption((caption = line));
    if (!context) return;
    context.clearRect(0, 0, width, height);
    context.fillStyle = "#fff";
    for (const [x, y, size, speed, phase] of dust) {
      context.globalAlpha = 0.2 + 0.2 * Math.sin(t * 2.094 + phase);
      context.beginPath();
      context.arc(x * width, (((y * height - speed * t) % height) + height) % height, size, 0, 7);
      context.fill();
    }
    context.strokeStyle = root.style.getPropertyValue("--c") || "#fff";
    context.lineCap = "round";
    for (const [start, x, y] of impacts) {
      const age = t - start;
      if (age < 0 || age > 0.7) continue;
      context.globalAlpha = 1 - age / 0.7;
      for (const [angle, speed, weight] of sparks) {
        const travel = (1 - (1 - age / 0.7) ** 2) * 0.5;
        const px = left + (x + Math.cos(angle) * speed * travel) * scale;
        const py = top + (y + Math.sin(angle) * speed * travel + 500 * age * age) * scale;
        const tail = 45 * scale * (1 - age);
        context.lineWidth = weight * scale * 1.4;
        context.beginPath();
        context.moveTo(px, py);
        context.lineTo(px - Math.cos(angle) * tail, py - Math.sin(angle) * tail);
        context.stroke();
      }
    }
    context.globalAlpha = 1;
  }

  function layout() {
    width = root.clientWidth;
    height = root.clientHeight;
    const portrait = window.matchMedia("(orientation: portrait)").matches;
    // Free space: the whole box on phones, above the text on portrait tablets, beside it otherwise.
    const [zx, zy, zw, zh] = phone
      ? [0, 0, width, height]
      : portrait
        ? [0, 90, width, height * 0.56]
        : [width * 0.46, 70, width * 0.53, height - 80];
    scale = (Math.min(zw, zh) / 1000) * (phone ? 0.98 : 1);
    left = zx + (zw - 1000 * scale) / 2;
    top = zy + (zh - 1000 * scale) / 2;
    zone.style.transform = `translate(${left}px,${top}px) scale(${scale})`;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  // Loop by rewinding and resetting every sprite. A plain GSAP repeat left the
  // football and gloves hidden from the second pass onwards.
  tl.eventCallback("onComplete", () => {
    tl.pause(0).invalidate();
    gsap.set(images, { autoAlpha: 0, x: 0, y: 0, scale: 1, rotation: 0 });
    gsap.set([ring, flash], { opacity: 0 });
    gsap.set(shake, { x: 0, y: 0 });
    root.style.setProperty("--c", "#ffb547");
    tl.play();
  });

  await Promise.all(images.map((img) => img.decode().catch(() => {})));
  tl.eventCallback("onUpdate", draw);
  const resize = new ResizeObserver(layout);
  resize.observe(root);
  layout();

  return {
    play: () => void tl.play(),
    pause: () => void tl.pause(),
    still: () => {
      tl.pause(STILL_AT);
      draw();
    },
    destroy: () => {
      resize.disconnect();
      tl.kill();
      scene.remove();
    },
  };
}
