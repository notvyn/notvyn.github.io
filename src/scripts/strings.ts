import { url } from "../lib/site";
import { $, $$, calm, centre, staged as onStage } from "./dom";
import { play, type SoundName } from "./sound";

/* The piano strings behind the skills. Each string is a strip of one rendered picture,
   bent into the shape of a vibrating string while it rings. */
export const Strings = (() => {
  const canvas = $<HTMLCanvasElement>(".skills canvas"), pen = canvas.getContext("2d")!, list = $(".strings"), rows = $$(".string"), pic = new Image();
  const SOURCE = [220, 314, 408, 502, 596, 690];
  const strip = rows.map((_, i) => SOURCE[Math.round(i * 5 / Math.max(1, rows.length - 1))]);
  const amp = rows.map(() => 0), loud = rows.map(() => 0);   // 1: the row glows, 2: the others also step back
  let ys: number[] = [], raf = 0, before = 0, w = 2000, h = 900, dpr = 1, gather = 0, drawn = rows.map(() => 1), staged = true;

  const scene = $(".skills"), hidden = () => scene.style.visibility === "hidden";

  function measure() {
    staged = onStage();
    if (staged) { w = 2000; h = 900; dpr = 1; ys = rows.map((r) => +r.style.getPropertyValue("--y")); }
    else { const box = canvas.parentElement!.getBoundingClientRect(); w = Math.round(box.width); h = Math.round(box.height); dpr = Math.min(1.5, devicePixelRatio || 1); ys = rows.map((r) => Math.round(r.getBoundingClientRect().bottom - box.top - 4)); }
    canvas.width = w * dpr; canvas.height = h * dpr; draw(0);
  }
  /** only: on phones just the rows that move are painted again */
  function draw(t: number, only?: boolean[]) {
    if (!pic.naturalWidth) return;
    pen.setTransform(dpr, 0, 0, dpr, 0, 0); if (!only) pen.clearRect(0, 0, w, h);
    const x0 = staged ? 0 : 640, anchor = staged ? 585 : 0, span = staged ? 1900 : w * 1.15;
    rows.forEach((_, i) => {
      const y = ys[i] + (89 + i * 2 - ys[i]) * gather, sy = strip[i] - 20, a = amp[i]; if (only) { if (!only[i]) return; pen.clearRect(0, y - 40, w, 80); }
      const half = w / 2 * drawn[i] * (1 - .33 * gather), from = w / 2 - half, to = w / 2 + half; if (half < 1) return;
      pen.globalAlpha = 1;
      if (a < .15) { pen.drawImage(pic, x0 + from, sy, to - from, 40, from, y - 20, to - from, 40); return; }
      const step = 32, N = a < 5 ? 4 : 7, swing = Math.sin(t / (11 + i * 2));
      for (let k = 0; k <= N; k++) {
        const p = k === N ? swing : Math.cos(Math.PI * (k + .5) / N); pen.globalAlpha = k === N ? .7 : 2.5 / N;
        for (let x = from; x < to; x += step) {
          const bend = x > anchor ? Math.sin(Math.PI * Math.min(1, (x - anchor) / span)) * a * p : 0;
          pen.drawImage(pic, x0 + x, sy, step, 40, x, y - 20 + bend, step, 40);
        }
      }
    });
    pen.globalAlpha = 1;
  }
  function ring(t: number) {
    const fade = Math.pow(.966, Math.min(6, (t - before || 16) / 16.7)); before = t; let live = false; const moved = amp.map((a) => a > 0);
    if (hidden()) amp.fill(0);   // nobody can see them, so stop at once
    amp.forEach((a, i) => { amp[i] = a * fade; if (amp[i] < .15) amp[i] = 0; else live = true; const hit = loud[i] > 0 && amp[i] > 1.4; rows[i].classList.toggle("hit", hit); if (!hit) loud[i] = 0; });
    list.classList.toggle("ringing", loud.includes(2)); draw(t, staged ? undefined : moved);
    raf = live ? requestAnimationFrame(ring) : 0;
  }
  const tone = (i: number) => `string-${1 + Math.round(i * 5 / Math.max(1, rows.length - 1))}` as SoundName;
  /** light: brighten the row and sound the note. Scrolling only makes the strings tremble. */
  function strike(i: number, force = 13, light = true, sing = light) {
    if (!rows[i] || hidden()) return; if (sing) play(tone(i), Math.min(1, force / 15), 110); if (light) loud[i] = 2;
    if (calm.matches) { rows.forEach((r, n) => r.classList.toggle("hit", n === i && light)); list.classList.toggle("ringing", light); setTimeout(() => { rows[i].classList.remove("hit"); list.classList.remove("ringing"); }, 1200); loud[i] = 0; return; }
    amp[i] = Math.max(amp[i], Math.min(20, force)); if (!raf) { before = performance.now(); raf = requestAnimationFrame(ring); }
  }
  /** the scroll plucks one string: it swings, glows and sounds, and the other rows stay easy to read */
  function pluck(i: number, force = 11) { strike(i, force, false, true); if (rows[i] && !hidden()) loud[i] = Math.max(loud[i], 1); }
  /** just the note, for phones */
  const sing = (i: number, volume = .6) => play(tone(i), volume, 110);
  rows.forEach((r, i) => r.addEventListener("click", () => strike(i, 14)));
  let last: number | null = null;   // running the pointer across the strings strums them
  $(".skills").addEventListener("pointermove", (e) => {
    const b = canvas.getBoundingClientRect(), y = (e.clientY - b.top) / b.height * h;
    if (last !== null) ys.forEach((s, i) => { if ((last! - s) * (y - s) < 0) strike(i, 8 + Math.min(8, Math.abs(y - last!) / 4)); });
    last = y;
  });
  $(".skills").addEventListener("pointerleave", () => { last = null; });
  const buttons = $$(".skills .filters button");
  buttons.forEach((b) => { b.onclick = () => {
    const by = b.dataset.by; buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b))); centre(b);
    rows.forEach((r, i) => { let any = false; $$(".tool", r).forEach((t) => { const yes = !by || t.dataset.by!.split(" ").includes(by); t.classList.toggle("off", !yes); t.classList.toggle("lit", !!by && yes); any = any || !!by && yes; }); if (any) setTimeout(() => strike(i, 11, false, true), i * 70); });
  }; });
  pic.onload = () => draw(0);
  new IntersectionObserver((seen, eye) => { if (seen.some((x) => x.isIntersecting)) { eye.disconnect(); pic.src = url("/scene/strings.webp"); } }, { rootMargin: "1200px" }).observe(canvas);
  return { measure, strike, pluck, sing, pose(g: number, d: number[]) { const same = g === gather && d.every((v, i) => v === drawn[i]); gather = g; drawn = d; if (!same && !raf) draw(0); } };
})();
