/* Phones and portrait tablets: what answers a finger. The page scrolls as normal; nothing here runs while it is still.
   The scenes that play as you scroll are in ride.ts. */
import { url } from "../lib/site";
import { $, $$, buzz, calm, staged } from "./dom";
import { coverOf, covers, current, frontBox } from "./records";
import { play } from "./sound";
import { Strings } from "./strings";

const lively = () => !staged() && !calm.matches;

/* endless little animations rest while their section is off the screen */
const eye = new IntersectionObserver((seen) => seen.forEach((s) => s.target.classList.toggle("away", !s.isIntersecting)));
[$(".hero"), $(".player")].forEach((e) => eye.observe(e));

/* ---- the stage: tap the piano ---- */
$(".hero-view").addEventListener("click", () => {
  if (staged()) return; play("open-chord", .9); buzz(12);
  if (!calm.matches) $(".hall").animate([{ filter: "brightness(1)" }, { filter: "brightness(1.7)", offset: .12 }, { filter: "brightness(1)" }], { duration: 1500, easing: "ease-out" });
});

/* ---- the passes swing on the rail when the row is pushed or one is tapped ---- */
const row = $(".passes"), swings = $$(".pass").map((e, i) => ({ e, a: 0, v: 0, k: 62 + (i % 3) * 13 }));
let raf = 0, clock = 0, was = 0;
function swing(t: number) {
  const dt = Math.min(.034, (t - clock) / 1000); clock = t; raf = 0; let live = false;
  for (const o of swings) {
    o.v += (-o.k * o.a - 3 * o.v) * dt; o.a = Math.max(-13, Math.min(13, o.a + o.v * dt));
    if (Math.abs(o.a) < .05 && Math.abs(o.v) < .4) o.a = o.v = 0; else live = true;
    o.e.style.transform = o.a && !staged() ? `rotate(${o.a.toFixed(2)}deg)` : "";
  }
  if (live && !staged()) raf = requestAnimationFrame(swing);
}
const push = () => { if (!raf) { clock = performance.now(); raf = requestAnimationFrame(swing); } };
row.addEventListener("scroll", () => { const by = row.scrollLeft - was; was = row.scrollLeft; if (!lively() || Math.abs(by) > 200) return; swings.forEach((o) => { o.v += by * .85; }); push(); }, { passive: true });
swings.forEach((o) => o.e.addEventListener("click", (e) => { if (!lively()) return; const b = o.e.getBoundingClientRect(); o.v += e.clientX < b.left + b.width / 2 ? -62 : 62; play("pass", .7); buzz(); push(); }));
new IntersectionObserver((seen) => { if (seen[0].isIntersecting && lively()) { swings.forEach((o, i) => { o.v += i % 2 ? -34 : 34; }); push(); } }, { threshold: .5 }).observe(row);

/* ---- the skills tremble and sound their note as they pass the middle of the screen. A tap strikes the real string (strings.ts), which is heavier to draw ---- */
const line = new IntersectionObserver((seen) => seen.forEach((s) => { if (s.isIntersecting && lively()) { Strings.sing($$(".string").indexOf(s.target as HTMLElement)); s.target.classList.add("hit"); setTimeout(() => s.target.classList.remove("hit"), 420); $(".tools", s.target).animate([{ translate: "0 0" }, { translate: "0 4px" }, { translate: "0 -3px" }, { translate: "0 2px" }, { translate: "0 -1px" }, { translate: "0 0" }], { duration: 520, easing: "ease-out" }); } }), { rootMargin: "-55% 0px -44% 0px" });
$$(".string").forEach((s) => { line.observe(s); s.addEventListener("click", () => { if (!staged()) buzz(); }); });

/* ---- the next record leaves its sleeve and lands on the turntable below ---- */
let flight: Animation | null = null; const vinyl = new Image(), label = $(".label");
new IntersectionObserver((seen, o) => { if (seen[0].isIntersecting) { o.disconnect(); if (!staged()) vinyl.src = url("/scene/vinyl.webp"); } }, { rootMargin: "600px" }).observe($(".rack"));
covers.swapped = () => {
  flight?.cancel(); if (!lively() || label.style.opacity === "0") return; const lp = $$(".lp")[current], held = lp.closest<HTMLElement>(".ride .pin-in"), box = held?.getBoundingClientRect() ?? { left: 0, top: -scrollY };   // inside a held section it travels with that
  buzz(); $(".screen").firstElementChild?.animate([{ opacity: 0, transform: "scale(1.06)" }, { opacity: 1, transform: "none" }], { duration: 520, delay: held ? 800 : 380, easing: "ease-out", fill: "backwards" });
  const to = label.getBoundingClientRect(); if (!vinyl.complete || !vinyl.naturalWidth || to.top > innerHeight) return;
  const from = held ? frontBox() : lp.getBoundingClientRect(), size = from.width * .94, disc = document.createElement("div"), cover = new Image(); cover.src = coverOf(current);
  disc.className = "flying"; disc.append(vinyl.cloneNode(), cover); Object.assign(disc.style, { width: size + "px", height: size + "px", left: from.left - box.left + from.width / 2 - size / 2 + "px", top: from.top - box.top + from.height / 2 - size / 2 + "px" }); (held ?? document.body).append(disc);
  const x = to.left + to.width / 2 - from.left - from.width / 2, y = to.top + to.height / 2 - from.top - from.height / 2, k = label.offsetWidth / .332 / size;
  label.style.opacity = "0";
  const land = () => { disc.remove(); label.style.opacity = ""; };
  flight = disc.animate([{ transform: "none", opacity: 0 }, { transform: "none", opacity: 1, offset: .02, easing: "cubic-bezier(.3, 0, .3, 1)" }, { transform: `translate(${x * .25}px, ${-size * .32}px) rotate(50deg)`, offset: .36, easing: "cubic-bezier(.5, 0, .4, 1)" }, { transform: `translate(${x}px, ${y}px) scale(${k}, ${k * .37}) rotate(200deg)` }], { duration: 760, delay: held ? 420 : 0, fill: "backwards" });   // once its album has been handed to the front
  flight.onfinish = () => { land(); play("needle", .8); buzz(14); }; flight.oncancel = land;
};

/* ---- swipe the picture in the lid for the next screenshot ---- */
const screen = $(".screen"), deck = $(".deck-crop"); let grip: { id: number; x: number; by: number } | null = null;
deck.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !staged() && !grip) grip = { id: e.pointerId, x: e.clientX, by: 0 }; });
deck.addEventListener("pointermove", (e) => { if (!grip || e.pointerId !== grip.id) return; grip.by = e.clientX - grip.x; const shot = screen.firstElementChild as HTMLElement; if (!calm.matches) shot.style.transform = `translateX(${grip.by * ($$(".thumbs button").length > 1 ? .8 : .15)}px)`; });
const release = (e: PointerEvent) => {
  if (!grip || e.pointerId !== grip.id) return; const by = grip.by; grip = null; const shot = screen.firstElementChild as HTMLElement, thumbs = $$(".thumbs button"), quiet = { duration: 260, easing: "cubic-bezier(.2, .7, .2, 1)" }; shot.style.transform = "";
  if (e.type === "pointercancel" || Math.abs(by) < 36 || thumbs.length < 2) { if (Math.abs(by) > 2 && !calm.matches) shot.animate([{ transform: `translateX(${by * .5}px)` }, { transform: "none" }], quiet); return; }
  const way = by < 0 ? 1 : -1, at = thumbs.findIndex((b) => b.getAttribute("aria-pressed") === "true"); thumbs[(at + way + thumbs.length) % thumbs.length].click(); buzz();
  if (!calm.matches) screen.firstElementChild!.animate([{ transform: `translateX(${way * 55}%)`, opacity: .3 }, { transform: "none", opacity: 1 }], { ...quiet, duration: 340 });
};
["pointerup", "pointercancel"].forEach((n) => deck.addEventListener(n as "pointerup", release)); addEventListener("pointerup", release);
