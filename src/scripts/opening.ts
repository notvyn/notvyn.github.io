/* The opening: a string is drawn and struck, the mark rises out of it, the spotlight comes on,
   and the mark takes its place in the corner. Skip, Escape or scrolling ends it at once. */
import { $, $$, root } from "./dom";
import { play } from "./sound";

const box = document.querySelector<HTMLElement>("#opening");
if (box && root.classList.contains("opening-on")) run(box);
else box?.remove();

function run(box: HTMLElement) {
  try { sessionStorage.opening = "seen"; } catch { /* private window */ }
  const wire = $<SVGSVGElement>(".wire", box), path = $<SVGPathElement>("path", wire), crest = $(".crest", box), black = $(".black", box), bar = $(".opening-bar", box);
  const lines = $$(".hero-text > *, .cue, .site nav"), home = $$<HTMLElement>(".site .logo, .bar .logo").find((e) => e.offsetParent) ?? null;
  const running: Animation[] = [], timers: number[] = []; let over = false, start = 0, raf = 0;
  const move = (e: Element, frames: Keyframe[], delay: number, duration: number, easing = "cubic-bezier(.3,0,.15,1)") => { const a = e.animate(frames, { delay, duration, easing, fill: "both" }); running.push(a); return a; };
  const at = (ms: number, f: () => void) => { timers.push(window.setTimeout(f, ms)); };
  const HIT = 750, LIGHT = 2650, FLY = 3150, END = 4500;

  // the string: drawn from the middle, then a standing wave that dies away
  const string = (now: number) => {
    start ||= now; const t = now - start, w = innerWidth, y = innerHeight / 2, drawn = 1 - Math.pow(1 - Math.min(1, t / 650), 3), gone = Math.max(0, Math.min(1, (t - LIGHT + 350) / 500));
    const half = w / 2 * drawn * (1 - gone * gone), a = t < HIT ? 0 : Math.exp(-(t - HIT) / 620) * Math.min(1, (t - HIT) / 40) * Math.min(90, innerHeight * .1), s = (t - HIT) / 1000; let d = "";
    for (let i = 0; i <= 80; i++) { const u = i / 80, x = w / 2 - half + 2 * half * u; d += `${i ? "L" : "M"}${x.toFixed(1)} ${(y + a * (Math.sin(Math.PI * u) * Math.cos(s * 62) + .35 * Math.sin(3 * Math.PI * u) * Math.cos(s * 131))).toFixed(1)}`; }
    path.setAttribute("d", d); wire.style.opacity = String(1 - gone); if (!over && gone < 1) raf = requestAnimationFrame(string);
  };
  raf = requestAnimationFrame(string);
  at(HIT, () => play("open-low")); at(LIGHT, () => play("light")); at(FLY + 250, () => play("open-chord", .8));

  move(crest, [{ clipPath: "inset(50% -10% 50% -10%)" }, { clipPath: "inset(-10% -10% -10% -10%)" }], HIT + 120, 1250, "cubic-bezier(.2,.7,.1,1)");
  move(crest, [{ filter: "brightness(1.9) drop-shadow(0 0 40px #ff9a3c)" }, { filter: "brightness(1) drop-shadow(0 0 0 #ff9a3c00)" }], HIT + 120, 1700, "ease-out");
  // the lamp stutters, then holds
  move(black, [{ opacity: 1, offset: 0 }, { opacity: .35, offset: .06 }, { opacity: .85, offset: .14 }, { opacity: .25, offset: .22 }, { opacity: .6, offset: .32 }, { opacity: 0, offset: 1 }], LIGHT, 1300, "linear");
  lines.forEach((e, i) => move(e, [{ opacity: 0, translate: "0 26px" }, { opacity: 1, translate: "0 0" }], FLY + 180 + i * 60, 800, "cubic-bezier(.2,.7,.2,1)"));
  if (home) {
    move(home, [{ opacity: 0 }, { opacity: 0, offset: .99 }, { opacity: 1 }], 0, END - 250, "linear");
    at(FLY, () => { const to = $("svg", home).getBoundingClientRect(), from = $("svg", crest).getBoundingClientRect(); move(crest, [{ transform: "none" }, { transform: `translate(${to.x + to.width / 2 - from.x - from.width / 2}px,${to.y + to.height / 2 - from.y - from.height / 2}px) scale(${to.width / from.width})` }], 0, END - FLY - 230, "cubic-bezier(.55,0,.15,1)"); });
  }
  move(bar, [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .9 }, { opacity: 0 }], 200, END - 200, "linear");
  at(END, () => finish(false));

  function finish(fast: boolean) {
    if (over) return; over = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout);
    ["wheel", "touchmove", "keydown"].forEach((n) => removeEventListener(n, stop));
    const done = () => { running.forEach((a) => a.cancel()); box.remove(); root.classList.remove("opening-on"); };
    if (fast) { running.forEach((a) => { if (a.effect && !(a.effect as KeyframeEffect).target?.closest("#opening")) a.finish(); }); box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" }).onfinish = done; } else done();
  }
  function stop(e: Event) { if (e instanceof KeyboardEvent && !["Escape", "ArrowDown", "PageDown", "End"].includes(e.key)) return; finish(true); }
  $("#skip-opening", box).addEventListener("click", () => finish(true));
  ["wheel", "touchmove", "keydown"].forEach((n) => addEventListener(n, stop, { passive: true }));
}
