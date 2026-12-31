/* The home page's own scrollbar on larger screens. The page itself scrolls as always; this only shows where it is, and can be dragged. */
import { $, $$ } from "./dom";

const bar = $(".pegs"), bead = $(".bead", bar), done = $(".string-done", bar), pegs = $$<HTMLAnchorElement>("a", bar);
let at = 0, clock = 0, frame = 0, held = false, fade = 0, stops: number[] = [], long = 1;

/** film.ts tells how far down the page each section rests, in the order of the links, and how far the page scrolls */
export function setPegs(places: number[], length: number) {
  stops = places.map((y) => y / length); long = length; pegs.forEach((p, i) => p.style.top = stops[i] * 100 + "%"); at = scrollY / long; draw();
}
function draw() {
  bead.style.top = at * 100 + "%"; done.style.transform = `scaleY(${at})`;
  stops.forEach((s, i) => pegs[i].classList.toggle("passed", at >= s - .002));
}
/** film.ts tells which section is on. Its name shows for a moment, then makes room */
export function tell(id: string) {
  pegs.forEach((p) => p.classList.toggle("now", p.hash === "#" + id)); bar.classList.add("telling"); clearTimeout(fade); fade = window.setTimeout(() => bar.classList.remove("telling"), 1800);
}
function glide(t: number) {
  const dt = Math.min(50, t - clock); clock = t; const to = scrollY / long; at += (to - at) * (1 - Math.exp(-dt / (held ? 45 : 110)));
  if (Math.abs(to - at) < .0002) { at = to; frame = 0; } else frame = requestAnimationFrame(glide);
  draw();
}
const wake = () => { if (!frame && stops.length) { clock = performance.now(); frame = requestAnimationFrame(glide); } };
addEventListener("scroll", wake, { passive: true });

bar.addEventListener("mousedown", (e) => e.preventDefault());   // the keyboard stays where it was
/* take the bead, or press anywhere on the string */
const follow = (e: PointerEvent) => { const r = bar.getBoundingClientRect(); scrollTo({ top: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) * long, behavior: "instant" }); };
bar.addEventListener("pointerdown", (e) => { if (e.button || (e.target as Element).closest("a")) return; e.preventDefault(); held = true; bar.classList.add("held"); bar.setPointerCapture(e.pointerId); follow(e); });
bar.addEventListener("pointermove", (e) => { if (held) follow(e); });
["pointerup", "pointercancel"].forEach((n) => bar.addEventListener(n, () => { held = false; bar.classList.remove("held"); }));
