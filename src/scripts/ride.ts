/* The scroll scenes on phones and portrait tablets (html.ride). The page keeps its normal order, but some sections hold still
   while the scroll plays their scene: the flight over the piano, the passes, the record and the envelope.
   Each one sits in a .pin (index.astro) that is taller than what it holds; styles/ride.css has the shapes.
   Everything is worked out from the scroll position, and nothing runs while the page is still. */
import { url } from "../lib/site";
import { $, $$, buzz, FLIGHT, flightOrder, picture, root as html } from "./dom";
import { choose, coverOf, covers, current, frontBox, match, place, ready, run, under } from "./records";
import { play } from "./sound";

type E = HTMLElement;
const clamp = (x: number) => Math.min(1, Math.max(0, x)), part = (x: number, a: number, b: number) => clamp((x - a) / (b - a)), ease = (x: number) => x * x * (3 - 2 * x), mix = (a: number, b: number, k: number) => a + (b - a) * k;
const show = (e: E, o: number) => { e.style.opacity = String(o); e.style.visibility = o < .004 ? "hidden" : ""; };
const topOf = (e: E) => e.getBoundingClientRect().top + scrollY;
const make = (tag: string, name: string, into: E) => { const e = document.createElement(tag); e.className = name; e.setAttribute("aria-hidden", "true"); into.append(e); return e; };

let on = false, raf = 0, clock = 0, now = 0, w = 0, h = 0, tall = 0;   // h: the space under the bar; tall: the same when the browser's own bar is tucked away

/* ---- 1. from the audience to the piano, over the keys, to the desk ---- */
const view = $(".hero-view"), hall = $(".hall"), crowd = $(".crowd"), words = $(".hero-text"), cue = $(".cue");
const K = 1600 / 560, got: boolean[] = [];   // K: how close the camera is where the flight starts, as in film.ts
const reel: ImageBitmap[] = []; let asked = false, desk: ImageBitmap | null = null, screen: HTMLCanvasElement | null = null, fade: E | null = null, frame = -1, shot = 0;

function fetchFlight() {
  if (asked) return; asked = true; const load = async () => {
    const get = async (name: string) => createImageBitmap(await (await fetch(url(`/flight/phone/${name}.webp`))).blob());   // unpacked once, so drawing one costs next to nothing
    for (let n = 0; n < FLIGHT; n += 4) await Promise.all(flightOrder.slice(n, n + 4).map((i) => get(String(i).padStart(2, "0")).then((m) => { reel[i] = m; got[i] = true; wake(); }, () => { /* the ones around it stand in */ })));
    await get("desk").then((m) => { desk = m; frame = -1; wake(); }, () => { /* the last picture of the flight stays */ });
  };
  document.readyState === "complete" ? void load() : addEventListener("load", () => void load(), { once: true });
}
const nearest = (f: number) => { for (let d = 0; d < FLIGHT; d++) { if (got[f - d]) return f - d; if (got[f + d]) return f + d; } return -1; };

function drawHero() {
  const t = now / h, z = ease(part(t, .03, .95)), k = Math.pow(K, z), e = (k - 1) / (K - 1), T = tall;
  const seen = part(t, .8, .95), at = picture(part(t, .9, 1.95)), f = nearest(at), flying = f >= 0 && seen > 0;
  if (at - shot < 9) { if (shot < 17 && at >= 17) play("lid", .7, 900); if (shot < 28 && at >= 28) play("cup", .6, 900); } shot = at;   // the lid shuts, the cup is set down
  hall.style.transform = `translate(${mix(w / 2, w / 2 + T / 36, e) - w / 2 * k}px,${mix(.7022, .5, e) * T - .7022 * T * k}px) scale(${k})`;
  crowd.style.transform = `translateY(${T * .1 * e}px) scale(${1 + .9 * e})`; show(crowd, 1 - part(t, .5, .85));   // the front rows are closer, so they pass faster
  hall.style.visibility = flying && seen >= 1 ? "hidden" : "";
  const out = part(t, .03, .5); words.style.transform = `translateY(${-h * .2 * ease(out)}px) scale(${1 + .18 * out})`; show(words, 1 - ease(clamp(out * 1.2))); show(cue, 1 - part(t, 0, .18));
  if (!screen || !fade) return; show(screen, flying ? seen : 0);
  const back = ease(part(t, 1.3, 1.95)), fit = Math.min(1, w * 1.04 / (T * 7 / 9)); screen.style.transform = `translateX(-50%) scale(${mix(1, fit, back)})`; fade.style.transform = `translateY(${T * (1 - fit) * (1 - back)}px)`; show(fade, clamp(back * 5));   // the dark below follows the picture's lower edge
  const pick = f === FLIGHT - 1 && desk ? FLIGHT : f; if (!flying || pick === frame) return; frame = pick; const m = pick === FLIGHT ? desk! : reel[f]; if (screen.width !== m.width) { screen.width = m.width; screen.height = m.height; } screen.getContext("2d", { alpha: false })!.drawImage(m, 0, 0);
}

/* ---- the held sections ---- */
interface Pin { box: E; inner: E; foot: E; from: number; len: number; draw(p: number): void; far(): number }
const pin = (id: string, foot: string, far: () => number, draw: (p: number) => void): Pin => { const box = $("#" + id).closest<E>(".pin")!; return { box, inner: $(".pin-in", box), foot: $(foot, box), from: 0, len: 1, draw, far }; };

/* 2. a row that rides sideways. It only ever adds to where the row is, so a finger can still push it */
function rider(row: E) {
  let at = 0, was = 0; const room = () => row.scrollWidth - row.clientWidth;
  return { far: () => Math.max(0, room() * 1.15), draw(p: number) { const by = (p - was) * room(); was = p; if (!by) return; if (Math.abs(row.scrollLeft - at) > 2) at = row.scrollLeft; at = Math.max(0, Math.min(room(), p === 1 && by > 0 ? room() : at + by)); row.scrollLeft = at; } };
}
const passes = rider($(".passes"));

/* 3. the record rises out of its sleeve, drops onto the turntable, and the lid opens on the project */
const lid = $(".lid"), label = $(".label"), plate = $(".plate"), LAND = .5; let disc: E | null = null, turning: E | null = null, sticker: HTMLImageElement | null = null, landed = false, cover = -1;
/* in screens: a moment for the first cover, what each further one gets, then the drop and the shelf moving up */
const WAIT = .12, EACH = .3, DROP = 1.05, SETTLE = .25, rack = $(".rack"), records = $$(".lp"), blurb = $(".pick-text"), notes = $(".play-text"); let climb = 0;
const count = () => records.filter((e) => !e.hidden).length, steps = () => count() - 1, tour = () => h * (WAIT + EACH * steps() + WAIT), playerLength = () => tour() + h * (DROP + SETTLE + .1);
function drawPlayer(p: number) {
  const y = p * playerLength(), end = tour(), drop = clamp((y - end) / (h * DROP)), box = pins.player.inner;
  covers.playing = drop > 0; run();
  show(blurb, 1 - part(drop, 0, .16)); show(notes, part(drop, .5, .85)); drawRecord(drop, box);
  const up = ease(part(y - end, h * (DROP - .05), h * (DROP + SETTLE * .8))); box.style.transform = up ? `translateY(${-climb * up}px)` : "";   // the shelf moves up to the bar, which makes room for the project's name
}
/* a finger runs along the row and picks whatever is under it, or swipes the picked album away for the next one */
let grip: { id: number; x: number; row: boolean; moved: boolean } | null = null, dragged = false;
rack.addEventListener("pointerdown", (e) => { dragged = false; if (on && e.pointerType !== "mouse") grip = { id: e.pointerId, x: e.clientX, row: under(e.clientX) >= 0, moved: false }; });
const picks = (i: number) => { if (i < 0 || i === current) return; if (playing()) swap(i); else choose(i); buzz(6); };
addEventListener("pointermove", (e) => { if (!grip || e.pointerId !== grip.id) return; if (Math.abs(e.clientX - grip.x) > 8) grip.moved = dragged = true; if (grip.moved && grip.row && !playing()) picks(under(e.clientX)); });
["pointerup", "pointercancel"].forEach((k) => addEventListener(k as "pointerup", (e) => {
  if (!grip || e.pointerId !== grip.id) return; const g = grip, by = e.clientX - g.x; grip = null; if (!g.moved || k === "pointercancel" && !g.row) return;
  if (g.row) { if (playing()) picks(under(e.clientX)); } else if (Math.abs(by) > 30) { const l = records.map((_, i) => i).filter((i) => !records[i].hidden); picks(l[l.indexOf(current) + (by < 0 ? 1 : -1)] ?? current); }
  if (!playing()) match(current);
}));
rack.addEventListener("click", (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);

let lastTap = 0; rack.addEventListener("click", (e) => { lastTap = e.clientX; }, true);
const playing = () => now > pins.player.from + tour() + h * DROP * LAND;
/** another record goes on while the lid is open */
function swap(i: number) { if (i === current) return; choose(i); ready(); covers.swapped(); }
/** scrolls at a pace that lets the record be seen. A touch stops it */
let trip = 0; const stopTrip = () => { cancelAnimationFrame(trip); trip = 0; }; ["touchstart", "wheel"].forEach((k) => addEventListener(k, stopTrip, { passive: true }));
function travel(to: number, ms: number) { stopTrip(); const from = scrollY; let t0 = 0; const go = (t: number) => { t0 ||= t; const k = clamp((t - t0) / ms); scrollTo({ top: mix(from, to, ease(k)), behavior: "instant" }); trip = k < 1 ? requestAnimationFrame(go) : 0; }; trip = requestAnimationFrame(go); }
/** plays the picked album (or swaps to i): straight to the end of the row, which looks the same, and on through the drop */
function playIt(i: number) {
  const y = now - pins.player.from; if (playing()) { swap(i); return; }
  covers.rest(2600); if (y > 0 && y < tour()) { now = pins.player.from + tour(); scrollTo({ top: now, behavior: "instant" }); }
  last.delete(pins.player); wake(); setTimeout(() => travel(pins.player.from + tour() + h * (DROP + SETTLE), 1700), covers.moving ? 520 : 0);
}
/** a cover or a filter was chosen by hand */
export function ridePicked(i: number, sorted = false) {
  if (!on) return false; if (!sorted) { const at = lastTap && under(lastTap); if (at && at >= 0 && at !== current) i = at; if (playing() || i === current) playIt(i); else { choose(i); match(i); } return true; }   // the backs are narrow, so the finger decides
  const y = now - pins.player.from, was = pins.player.len; measure(); const more = pins.player.len - was;
  if (y > h * WAIT) { now = y > was - h * (DROP + SETTLE + .1) ? now + more : pins.player.from + h * (WAIT + EACH * covers.place(i)); scrollTo({ top: now, behavior: "instant" }); }
  covers.sync(); place(i); last.delete(pins.player); wake(); return true;
}
/** the link to the turntable plays the cover in front */
export function rideTo(id: string, smooth: boolean) { if (!on || id !== "player" || !smooth) return false; playIt(current); return true; }
function drawRecord(p: number, box: E) {
  const down = p >= LAND; if (down !== landed) { landed = down; label.style.opacity = down ? "" : "0"; plate.style.opacity = down ? "" : "1"; if (down) { play("needle", 1, 600); buzz(12); } }
  const open = ease(part(p, .54, .97)); lid.style.transform = open < 1 ? `perspective(1100px) rotateX(${(open - 1) * 86}deg)` : ""; show(lid, clamp(open * 6));
  if (!disc || !turning || !sticker) return; disc.style.visibility = p > 0 && !down ? "visible" : "hidden"; if (p <= 0 || down) return;
  if (cover !== current) { cover = current; sticker.src = coverOf(current); }
  const o = box.getBoundingClientRect(), a = frontBox(), b = label.getBoundingClientRect(), size = a.width * .94, up = ease(part(p, 0, .26)), fall = part(p, .28, LAND), side = ease(fall), drop = fall * fall;
  const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2 - size * 1.02 * up, k = label.offsetWidth / .332 / size;
  const x = mix(x0, b.left + b.width / 2, side) - o.left - size / 2, y = mix(y0, b.top + b.height / 2, drop) - o.top - size / 2;
  disc.style.width = disc.style.height = size + "px"; disc.style.transform = `translate(${x}px,${y}px) scale(${mix(1, k, side)},${mix(1, k * .37, ease(part(fall, .25, 1)))})`;
  disc.style.clipPath = fall > 0 ? "" : `inset(-10% -10% ${Math.max(0, size * (1 - 1.02 * up) - (a.width - size) / 2)}px)`;   // whatever is still inside the sleeve stays out of sight
  turning.style.transform = `rotate(${40 * up + 160 * side}deg)`;
}

/* 5. an envelope slides up, opens, and hands over the ticket. Then the stub comes loose */
const contact = $(".contact"), ticket = $(".ticket"), stub = $(".stub"), envelope = [$(".envelope.back"), $(".envelope.front")], flap = $(".envelope.flap"), credit = $(".credit"), touch = $(".contact .heading"); let torn = false, risen = false;
function drawEnvelope(p: number) {
  const rise = ease(part(p, 0, .24)), unseal = ease(part(p, .25, .42)), out = ease(part(p, .42, .8)), leave = ease(part(p, .62, .86)), tear = ease(part(p, .88, 1)), size = envelope[0].offsetHeight, sunk = size * 1.15 * (1 - rise + leave), turn = unseal * 180;
  const inside = envelope[0].offsetTop + 16 - ticket.offsetTop;   // from its own place to just under the envelope's mouth
  for (const e of [...envelope, flap]) e.style.visibility = p > 0 && leave < 1 ? "visible" : "hidden";
  envelope.forEach((e) => { e.style.transform = `translateY(${sunk}px)`; }); flap.style.transform = `translateY(${sunk}px) perspective(900px) rotateX(${turn}deg)`; flap.style.zIndex = turn > 90 ? "1" : "4";
  show(ticket, p > 0 ? 1 : 0); ticket.style.transform = `translateY(${inside * (1 - out) + size * 1.15 * (1 - rise)}px) rotate(${-1.5 * out}deg)`;
  show(touch, part(p, .66, .84)); show(credit, part(p, .8, .92)); stub.style.transform = tear ? `translate(${3 * tear}px,${7 * tear}px) rotate(${2.5 * tear}deg)` : "";
  if (p > .03 !== risen) { risen = !risen; if (risen) play("envelope", .7, 1400); }
  if (tear > .4 !== torn) { torn = !torn; if (torn) { play("tear", .8, 900); buzz(14); } }
}

const pins: Record<string, Pin> = {
  experience: pin("experience", ".passes", passes.far, passes.draw),
  player: pin("player", ".deck-crop", playerLength, drawPlayer),
  contact: pin("contact", ".contact", () => h * 1.5, drawEnvelope),
};

/* the skills slide in from alternate sides, and their strings are drawn out with them */
const rows = $$(".string"), wires = $(".skills canvas"), strings = $(".strings"); let lines: number[] = [], wired = 0;
function drawSkills(bottom: number) {
  rows.forEach((r, i) => { const q = ease(clamp((bottom - lines[i]) / (h * .3))); r.style.transform = q < 1 ? `translateX(${(1 - q) * (i % 2 ? -90 : 90)}px)` : ""; r.style.opacity = String(q); });
  const q = ease(clamp((bottom - wired) / (h * .55))); wires.style.transform = q < 1 ? `scaleX(${q})` : "";
}

function draw() {
  const y = now, near = (top: number, len: number) => y + h * 1.5 > top && y - h * .5 < top + len;
  if (y < h * 3.6) drawHero();
  for (const p of Object.values(pins)) { const at = clamp((y - p.from) / p.len); if (near(p.from, p.len) || at !== last.get(p)) { last.set(p, at); p.draw(at); } }
  if (near(wired, h * 1.4) || !skilled) { drawSkills(y + 64 + h); skilled = true; }
}
const last = new Map<Pin, number>(); let skilled = false;

function loop(t: number) {
  raf = 0; if (!on) return; const dt = t - clock > 200 ? .016 : Math.min(.04, (t - clock) / 1000 || .016), want = scrollY; clock = t;
  now = Math.abs(want - now) > h * 1.6 ? want : now + (want - now) * (1 - Math.exp(-dt * 13)); if (Math.abs(want - now) < .4) now = want; draw(); if (now !== want) wake();
}
function wake() { if (on && !raf) raf = requestAnimationFrame(loop); }

/** Where everything is. Heights come from the smallest screen, so the browser's bar sliding away moves nothing. */
function measure() {
  if (!on) return; w = html.clientWidth; h = $(".title").offsetHeight; tall = view.offsetHeight;
  for (const p of Object.values(pins)) {
    const foot = p.foot.getBoundingClientRect().bottom - p.inner.getBoundingClientRect().top; p.inner.style.setProperty("--top", Math.round(Math.min(64, 64 + h - foot)) + "px");
    p.box.style.setProperty("--ride", Math.round(p.far()) + "px");
  }
  const top = $(".player").offsetTop + $(".deck-crop").offsetHeight; const bar = $(".projects .filters"), inside = (e: E) => e.getBoundingClientRect().top - pins.player.inner.getBoundingClientRect().top, upTo = top + 62 - inside(bar) < h ? inside(bar) : inside(rack) + 2;   // the filters stay if the name still fits under the turntable
  climb = Math.round(Math.max(0, Math.min(top + 150 - h, upTo) - 64 + parseFloat(pins.player.inner.style.getPropertyValue("--top")))); $(".tally").style.top = bar.offsetTop + "px"; blurb.style.top = rack.offsetTop + rack.offsetHeight + "px"; pins.player.inner.style.marginBottom = -climb + "px";
  for (const p of Object.values(pins)) { p.from = topOf(p.box) - parseFloat(p.inner.style.getPropertyValue("--top")); p.len = Math.max(1, p.far()); }
  const end = pins.contact; end.from -= h * .4; end.len += h * .4 - 80;   // the envelope is already on its way while the hall scrolls in, and done a little before the page ends
  const s = topOf(strings); lines = rows.map((r) => s + r.offsetTop + r.offsetHeight * .5); wired = s; skilled = false; wake();
}
new ResizeObserver(measure).observe($("#stage")); addEventListener("scroll", wake, { passive: true });

/** Turned on and off by film.ts, together with the layout */
export function ride(yes: boolean) {
  if (yes === on) { measure(); return; } on = yes; html.classList.toggle("ride", yes);
  if (yes) {
    if (!screen) {
      screen = make("canvas", "flight", view) as HTMLCanvasElement; screen.width = 700; screen.height = 900; fade = make("i", "fade", view);
      disc = make("div", "flying", pins.player.inner); turning = make("div", "", disc); turning.innerHTML = `<img src="${url("/scene/vinyl.webp")}" alt=""><img alt="">`; sticker = turning.lastElementChild as HTMLImageElement;
      $$(".envelope > svg").forEach((s) => s.setAttribute("preserveAspectRatio", "none"));
    }
    contact.classList.remove("waiting"); landed = true; frame = -1; now = scrollY; fetchFlight(); measure(); covers.sync(); place(current);
  } else {
    $(".tally").style.top = ""; [hall, crowd, words, cue, lid, label, plate, ticket, stub, credit, touch, flap, wires, pins.player.inner, blurb, notes, ...records, ...envelope, ...rows].forEach((e) => { for (const p of ["transform", "opacity", "visibility", "z-index", "margin-bottom", "top"]) e.style.removeProperty(p); });
    if (disc) disc.style.visibility = "hidden";
  }
}
/** the stretch of the page that belongs to the covers */
export const rideRail = () => { const n = steps(); return on && n > 0 ? { top: pins.player.from + h * WAIT, each: h * EACH, n } : null; };
/** Where a link should stop, when that is not simply the top of the section */
export function stop(id: string) { if (!on) return null; measure(); return id === "home" ? 0 : id === "player" ? pins.player.from + tour() + h * (DROP + SETTLE) : id === "contact" ? pins[id].from + pins[id].len : id === "projects" ? pins.player.from + (covers.place(current) ? h * (WAIT + EACH * covers.place(current)) : 0) : pins[id]?.from ?? null; }
