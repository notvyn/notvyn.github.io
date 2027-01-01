/* The shelf, the turntable and the phone menu */
import { INVITE, PROJECTS } from "../content";
import type { Project, Shot } from "../lib/types";
import { isVideo, pageOf, url } from "../lib/site";
import { $, $$, calm, centre, root, staged } from "./dom";
import { play } from "./sound";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const media = (m: Shot) => isVideo(m.src) ? `<video src="${esc(url(m.src))}" autoplay muted loop playsinline aria-label="${esc(m.alt)}"></video>` : `<img src="${esc(url(m.src))}" alt="${esc(m.alt)}" loading="lazy" decoding="async">`;

export let current = 0;
let type = "";
const records = $$(".lp"), total = $(".tally span"), shown = () => PROJECTS.map((_, i) => i).filter((i) => !type || PROJECTS[i].type === type).concat(YOURS);
/** The album after the last project: it stays on the shelf whatever is filtered, and leads to the request form */
const YOURS = PROJECTS.length, about = (i: number) => i === YOURS ? INVITE : PROJECTS[i];
export const coverOf = (i: number) => url(about(i).cover);

function showShot(p: Project | null, i: number) {
  $(".screen").innerHTML = !p ? `<div class="soon"><img src="${esc(coverOf(YOURS))}" alt=""><span>Your project here</span></div>` : p.shots.length ? media(p.shots[i]) : `<div class="soon"><img src="${esc(url(p.cover))}" alt=""><span>${esc(p.status || "Screenshots coming soon")}</span></div>`;
  $$(".thumbs button").forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));
}
/* ---- picking an album ----
   Every album has its own place in the row and never leaves it for another. One of them is picked: a hand draws it out of the row,
   carries it to the front and turns it to face you. When the next one is picked, it goes back the same way, into the same gap.
   The scroll, a click or a finger only say which album is picked (`choose`). The hand then moves at its own pace (`out`). */
interface Rail { top: number; each: number; n: number }   // the stretch of the page that belongs to the albums, in pixels, and how many steps it has
export const covers = {
  scroll: 0, hold: 0, moving: false,
  /** set by film.ts and ride.ts: the record is on its way to the turntable, so the choice is made */
  playing: false,
  /** set by film.ts */
  rail: (): Rail | null => null,
  /** set by film.ts: an album (or, with `sorted`, a filter) was chosen by hand. True if nothing more has to be done */
  picked: (_i: number, _sorted?: boolean): boolean => false,
  /** set by touch.ts: another record goes on the turntable */
  swapped: () => { /* nothing to show */ },
  /** the scroll picks the next album */
  read() {
    if (this.hold && performance.now() > this.hold) this.hold = 0;
    const r = this.rail(); if (!r) return; const x = (scrollY - r.top) / r.each, next = snap(x, r.n), by = next - this.scroll; if (!by) return;
    this.scroll = next; if (!this.hold && !(Math.abs(by) > 2 && (x < 0 || x > r.n))) choose(shown()[next]);   // a leap over the shelf picks nothing
  },
  /** a link is on its way somewhere, so the picked album stays */
  rest(ms = 1600) { this.hold = performance.now() + ms; },
  /** the page was moved on purpose: from here on the scroll counts again */
  sync() { const r = this.rail(); if (r) this.scroll = snap((scrollY - r.top) / r.each, r.n); },
  /** where album i is in the row, from 0 */
  place: (i: number) => Math.max(0, shown().indexOf(i)),
};
["wheel", "touchstart"].forEach((n) => addEventListener(n, () => { covers.hold = 0; }, { passive: true }));
/** Moves the page to where album i belongs. Nobody sees it, because the shelf holds still on the screen meanwhile */
export function match(i: number) {
  const r = covers.rail(); if (!r) return; const x = (scrollY - r.top) / r.each; if (x > r.n + .01) return;
  if (x < -.45) { covers.rest(1200); scrollTo({ top: r.top + covers.place(i) * r.each, behavior: "smooth" }); return; }
  scrollTo({ top: Math.round(r.top + covers.place(i) * r.each), behavior: "instant" }); covers.scroll = covers.place(i);
}

/* A small push is enough for the next cover, in the direction of the scroll. Once the scroll has stopped, the page is moved to where that
   cover belongs, so the next push starts from there. Nobody sees it, because the shelf holds still on the screen meanwhile. */
let way = 1, turned = 0, quiet = 0, finger = false, bar = false;
const snap = (x: number, n: number) => Math.max(0, Math.min(n, way > 0 ? Math.floor(x + .94) : Math.ceil(x - .94)));
function settle() {
  const r = covers.rail(); if (!r || finger || bar || covers.hold) return; const x = (scrollY - r.top) / r.each; if (x <= 0 || x >= r.n) return;
  const to = Math.round(r.top + snap(x, r.n) * r.each); if (Math.abs(to - scrollY) > 1) scrollTo({ top: to, behavior: "instant" });
}
let pause = 110; addEventListener("wheel", (e) => { pause = Math.abs(e.deltaY) < 50 ? 220 : 110; }, { passive: true });   // a trackpad runs out slowly, a wheel stops at once
const soon = () => { clearTimeout(quiet); quiet = window.setTimeout(settle, pause); };
addEventListener("scroll", () => { const y = scrollY; if (way > 0 ? y > turned : y < turned) turned = y; else if (Math.abs(y - turned) > 5) { way = -way; turned = y; } soon(); }, { passive: true });   // a finger that trembles does not turn it round
addEventListener("touchstart", () => { finger = true; }, { passive: true }); ["touchend", "touchcancel"].forEach((n) => addEventListener(n, (e) => { finger = !!(e as TouchEvent).touches.length; soon(); }, { passive: true }));
addEventListener("pointerdown", (e) => { bar = e.pointerType === "mouse" && (e.clientX >= root.clientWidth || !!(e.target as Element).closest(".pegs")); }); ["wheel", "keydown", "pointermove"].forEach((n) => addEventListener(n, (e) => { if (bar && !(e as PointerEvent).buttons) { bar = false; soon(); } }, { passive: true }));   // the page is not moved while its scrollbar is in someone's hand

/* ---- the shelf ---- */
interface Shelf { front: { x: number; z: number; turn: number }; row: { x: number; turn: number }; gap: number; pull: number; lift: number }
const things = records.map((el) => ({ el, disc: $(".disc", el), out: 0, speed: 0, tip: 0, drawn: "", ajar: false }));
const pick = $(".pick-text"), heading = $("h3", pick), line = $("p", pick), cta = $<HTMLAnchorElement>(".btn", pick), ctaWords = cta.textContent!, rack = $(".rack");
let thumbs = 0, aim = { turn: 0, tip: 0 }, over = -1, clock = 0, running = 0, later = 0, fresh = true, said = 0, voice = 1;
const lean = { turn: 0, tip: 0 }, unit = (x: number) => Math.min(1, Math.max(0, x)), soft = (x: number) => x * x * x * (x * (6 * x - 15) + 10), mix = (a: number, b: number, k: number) => a + (b - a) * k;
const riding = () => root.classList.contains("ride");

/** The picked album stands on the left, the row on the right */
function shelf(): Shelf {
  const n = shown().length; if (staged()) return { front: { x: 158, z: -78, turn: -19 }, row: { x: 706, turn: 52 }, gap: Math.min(112, 560 / Math.max(1, n - 1)), pull: 300, lift: 16 };
  const w = rack.clientWidth, size = records[current].offsetWidth, x = 20 + size + Math.max(26, w * .1), last = w - 14 - size * .34; return { front: { x: 22, z: -20, turn: -9 }, row: { x, turn: 66 }, gap: Math.min(size * .36, (last - x) / Math.max(1, n - 1)), pull: size * .8, lift: 8 };
}
/** Where the picked album stands, on the screen */
export function frontBox() { const b = rack.getBoundingClientRect(), e = records[current], s = shelf(); return { left: b.left + s.front.x, top: b.top + e.offsetTop, width: e.offsetWidth, height: e.offsetHeight }; }
/** The place in the row under a finger, or -1 */
export function under(x: number) { const s = shelf(), l = shown(), k = (x - rack.getBoundingClientRect().left - s.row.x) / s.gap; return k < -.6 ? -1 : l[Math.max(0, Math.min(l.length - 1, Math.floor(k)))]; }

/** Album number k of the row, drawn out this far. First it slides out along its own sleeve, past its neighbours, then it is carried to the front and turned */
function spot(k: number, out: number, s: Shelf) {
  const slide = soft(unit(out / .52)) * s.pull, carry = soft(unit((out - .24) / .76)), a = s.row.turn * Math.PI / 180;
  return { x: mix(s.row.x + s.gap * k - Math.cos(a) * slide, s.front.x, carry), y: -s.lift * Math.sin(Math.PI * unit((out - .1) / .9)), z: mix(Math.sin(a) * slide * .8, s.front.z, carry), turn: mix(s.row.turn, s.front.turn, carry) };
}
function pose(dt: number) {
  const s = shelf(), l = shown(), free = l.every((i) => i === current || things[i].out < .6); let still = true;   // the hand puts one back before the next is quite out
  const to = (from: number, goal: number, rate: number) => { const x = from + (goal - from) * (1 - Math.exp(-dt * rate)); if (Math.abs(goal - x) < .002) return goal; still = false; return x; };
  lean.turn = to(lean.turn, aim.turn, 9); lean.tip = to(lean.tip, aim.tip, 9);
  l.forEach((i, k) => {
    const t = things[i], goal = i === current ? free ? 1 : .1 : over === i ? .16 : 0, w = i === current ? 7.4 : 8.6, x = t.out - goal, e = Math.exp(-w * dt), q = (t.speed + w * x) * dt;   // a spring that never overshoots
    t.out = goal + (x + q) * e; t.speed = (t.speed - w * q) * e; if (Math.abs(t.out - goal) < .0006 && Math.abs(t.speed) < .008) { t.out = goal; t.speed = 0; } else still = false;
    if (i === current && goal < 1) still = false; const g = spot(k, t.out, s), front = unit((t.out - .8) * 5);
    const now = `translate3d(${g.x.toFixed(2)}px,${g.y.toFixed(2)}px,${g.z.toFixed(2)}px) rotateX(${(lean.tip * front).toFixed(2)}deg) rotateY(${(g.turn + lean.turn * front).toFixed(2)}deg)`;
    if (now !== t.drawn) { t.drawn = now; t.el.style.transform = now; t.el.style.zIndex = String(k + 1); }
    const ajar = t.out > .02; if (ajar !== t.ajar) { t.ajar = ajar; t.el.classList.toggle("ajar", ajar); }
    if (staged()) { const d = soft(unit((t.out - .86) / .14)); if (d !== t.tip) { t.tip = d; t.disc.style.transform = `translateX(${(150 * d).toFixed(2)}px) rotate(${(60 * d).toFixed(2)}deg)`; } }   // the disc looks out once the album stands in front
  });
  return still;
}
/** The words leave with one album and come back with the next */
function speak(dt: number) {
  if (said !== current) { voice = Math.max(0, voice - dt / .16); if (!voice) tell(); }
  else { const goal = unit((things[current].out - .55) / .35); voice = goal > voice ? Math.min(goal, voice + dt / .3) : goal; }
  const o = voice < 1 ? soft(voice).toFixed(3) : "", y = voice < 1 ? `translateY(${((1 - soft(voice)) * 12).toFixed(1)}px)` : ""; for (const e of [heading, line, cta]) { e.style.opacity = o; e.style.transform = e === cta ? "" : y; }
  return said === current && voice === 1;
}
function step(t: number) {
  running = 0; if (!staged() && !riding()) return; const dt = Math.min(.05, Math.max(.001, (t - clock) / 1000)); clock = t;
  covers.read(); if (covers.playing) ready(); const still = pose(dt), quiet = speak(dt); covers.moving = !still; if (!still || !quiet) run();
}
export function run() { if (!running && (staged() || riding())) { const now = performance.now(); if (now - clock > 60) clock = now - 16; running = requestAnimationFrame(step); } }
/** Album i is picked. The hand does the rest */
export function choose(i: number) {
  if (i === current) return; current = i; over = -1; play("record", .45, 160); mark(); covers.moving = true; clearTimeout(later); fresh = false; later = window.setTimeout(rested, 260); run();
}
const rested = () => { clearTimeout(later); if (covers.moving) later = window.setTimeout(rested, 120); else ready(); };
/** Which covers are on show and which one is in front */
function mark() { const l = shown(); total.textContent = current === YOURS ? "Next up" : `${l.indexOf(current) + 1} of ${l.length - 1}`; records.forEach((el, i) => { el.hidden = !l.includes(i); el.classList.toggle("now", i === current); el.setAttribute("aria-pressed", String(i === current)); }); }
function tell() { const p = about(current); said = current; heading.textContent = p.name; heading.classList.toggle("long", p.name.length > 14); line.textContent = p.line || "Details coming soon."; cta.textContent = current === YOURS ? INVITE.button : ctaWords; }
/** The turntable is made ready for the cover in front. Covers that only pass by never get this far */
export function ready() { clearTimeout(later); if (!fresh) { fresh = true; describe(); } }
/** Puts record i in front and on the turntable, without the journey */
export function place(i: number) {
  current = i; clearTimeout(later); fresh = true; mark(); tell(); describe(); voice = 1;
  if (staged() || riding()) { things.forEach((t, n) => { t.out = n === i ? 1 : 0; t.speed = 0; }); pose(.001); speak(.001); run(); }
  else { records.forEach((el) => { el.style.transform = el.style.zIndex = ""; }); centre(records[i]); }
}
function describe() {
  const i = current, a = about(i), p = i === YOURS ? null : PROJECTS[i], link = $<HTMLAnchorElement>(".project-link");
  $<HTMLImageElement>(".fly-label").src = $<HTMLImageElement>(".label img").src = coverOf(i);
  const h = $(".play-text h2"); h.textContent = a.name; h.classList.toggle("long", a.name.length > 12);
  $(".play-text .line").textContent = a.line || "Details coming soon."; $(".tools-line").textContent = p ? p.tools.join(", ") : ""; link.href = p ? pageOf(p) : "#contact"; link.textContent = p ? "Open project page" : INVITE.button; link.dataset.short = p ? "Open" : "Start";
  $(".thumbs").innerHTML = p && p.shots.length > 1 ? p.shots.map((m, n) => `<button type="button" aria-label="${esc(m.alt || "Screenshot " + (n + 1))}">${media({ ...m, alt: "" }).replace(" src=", " data-src=")}</button>`).join("") : "";
  clearTimeout(thumbs); thumbs = window.setTimeout(() => $$<HTMLImageElement>(".thumbs [data-src]").forEach((m) => { m.src = m.dataset.src!; }), staged() ? 0 : 500);   // on phones the small ones load only once a record is given a moment
  $$(".thumbs button").forEach((b, n) => { b.onclick = () => showShot(p, n); });
  $(".others").classList.toggle("many", PROJECTS.length > 6);
  $(".others").innerHTML = PROJECTS.map((o, n) => n === i ? "" : `<button type="button" data-i="${n}" aria-label="Play ${esc(o.name)}"><img src="${esc(url(o.cover))}" alt=""></button>`).join("");
  $$(".others button").forEach((b) => { b.onclick = () => swapPlaying(Number(b.dataset.i)); });
  showShot(p, 0);
}

records.forEach((el, i) => { el.onclick = () => {
  if (covers.picked(i) || i === current && staged()) return;
  if (staged() && !calm.matches) { choose(i); match(i); return; }
  play("record"); place(i); covers.swapped();
}; });
/** The same change while a record is playing: the old one fades out, the new one fades in */
function swapPlaying(i: number) {
  const parts = $$(".label img, .screen, .play-text h2, .play-text .line, .tools-line, .thumbs"), quick = calm.matches || !staged();
  const done = () => { place(i); play("needle"); $(".project-link").focus({ preventScroll: true }); };
  if (quick) { done(); return; }
  $(".others").style.pointerEvents = "none";
  void Promise.all(parts.map((e) => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease-in", fill: "forwards" }).finished)).then((gone) => { done(); gone.forEach((m) => m.cancel()); $(".others").style.pointerEvents = ""; parts.forEach((e, n) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480, delay: Math.min(n, 4) * 40, easing: "ease-out", fill: "backwards" })); });
}
const types = $$("[data-type]");
types.forEach((b) => { b.onclick = () => {
  type = b.dataset.type ?? ""; types.forEach((x) => x.setAttribute("aria-pressed", String(x === b))); centre(b);
  const list = shown(), i = list.includes(current) ? current : list[0]; place(i); covers.picked(i, true);
}; });
/* the front record leans a little towards the pointer, and the one under it eases forward along the shelf */
let px = -1, py = -1;
$(".projects").addEventListener("pointermove", (e) => {
  if (!root.classList.contains("film-on") || e.pointerType !== "mouse" || (e.clientX === px && e.clientY === py)) return; px = e.clientX; py = e.clientY;
  const b = $(".projects").getBoundingClientRect(), hit = (e.target as Element).closest<HTMLElement>(".lp"), busy = things[current].out < .97;
  over = hit && !busy ? Number(hit.dataset.i) : -1; aim = busy ? { turn: 0, tip: 0 } : { turn: ((px - b.left) / b.width - .3) * 16, tip: ((py - b.top) / b.height - .6) * -7 }; run();
});
$(".projects").addEventListener("pointerleave", () => { over = -1; aim = { turn: 0, tip: 0 }; run(); });
/* coming back from a project page returns to the same record */
$(".project-link").addEventListener("click", (e) => { if (current === YOURS) invite(e); else history.replaceState(null, "", "#player/" + PROJECTS[current].slug); });
/* the visitor's own album opens the request form, which listens to the ticket (request.ts) */
function invite(e: Event) { e.preventDefault(); e.stopPropagation(); $("[data-request]").click(); }
cta.addEventListener("click", (e) => { if (current === YOURS) invite(e); });

/* ---- phone menu ---- */
const menu = $("#menu"), button = $("#menu-button");
const open = (yes: boolean) => { menu.hidden = !yes; button.setAttribute("aria-expanded", String(yes)); };
button.onclick = () => open(menu.hidden !== false);
menu.onclick = (e) => { if ((e.target as Element).closest("a")) open(false); };
