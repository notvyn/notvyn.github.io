import { setPegs, tell } from "./pegs";
import { PROJECTS } from "../content";
import { FILM, SECTIONS, url } from "../lib/site";
import { $, $$, calm, FLIGHT, flightOrder, picture, root as html } from "./dom";
import { covers, current, place, run } from "./records";
import { ride, rideRail, rideTo, ridePicked, stop } from "./ride";
import { play } from "./sound";
import { Strings } from "./strings";

/* The one-take scroll. The page is one tall film; scrolling moves the camera.
   Time runs from 0 to END; STOP says where each section comes to rest. */
declare global { interface Window { jumpTo(t: number): void } }

{
  const film = $("#film");
  const END = FILM.end, SHELF = FILM.shelf, STEP = FILM.step, WALL = FILM.wall, LIGHTS = FILM.lights, STOP = { home: 0, about: 3.35, projects: SHELF, player: 7.7, experience: 10.1, skills: 12.1, awards: WALL, contact: 18.4 };
  type Place = keyof typeof STOP;
  const view = Object.fromEntries(Object.keys(STOP).map((id) => [id, $("#" + id)])) as Record<Place, HTMLElement>;
  const el = { hero: $(".hero-view"), crowd: $(".crowd"), title: $(".title"), desk: $(".desk"), still: $(".desk img"), veil: $(".veil"), say: $(".say"), rail: $(".rail"), expTitle: $(".experience .heading"), skillTitle: $(".skills .heading"), skillFilters: $(".skills .filters"), glow: $(".glow"), walk: $(".walk"), wall: $(".projects .wallpaper"), shelf: $(".shelf-layer"), rack: $(".rack"), pick: $(".pick-text"), fly: $(".fly"), flyLabel: $(".fly-label"), peg: $(".peg"), dusk: $(".dusk"), deck: $(".deck-layer"), lid: $(".lid"), label: $(".label"), playText: $(".play-text"), change: $(".change"), hall: $(".hall-view"), touch: $(".contact .heading"), ticket: $(".ticket"), stub: $(".stub"), hallFront: $(".hall-front"), restBack: $(".rest-back"), envBack: $(".envelope.back"), envFront: $(".envelope.front"), flap: $(".envelope.flap"), credit: $(".credit") };
  const passes = $$(".pass"), frames = $$(".certificate"), rows = $$(".string"), pen = $<HTMLCanvasElement>(".desk canvas").getContext("2d")!;
  let mode = "", unit = 1, pos = 0, extra = 0, cover = 1, wide = 1, low = 0, now = 0, want = 0, before = 0, frame = -1, reel: HTMLImageElement[] | null = null, clock = 0, shownHere = "";

  const spots = new Map<HTMLElement, [number, number]>();   // where the words of the skills stand
  let shot = 0, awake = 0, falling = false, fallen = 0;   // the disc on its way down: 0 in the sleeve, 1 on the platter
  type E = HTMLElement;
  const clamp = (x: number) => Math.min(1, Math.max(0, x)), part = (a: number, b: number) => clamp((now - a) / (b - a)), ease = (x: number) => x * x * (3 - 2 * x), glide = (x: number) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, mix = (a: number, b: number, k: number) => a + (b - a) * k;
  const show = (e: E, o: number) => { e.style.opacity = String(o); e.style.visibility = o < .004 ? "hidden" : ""; };
  const zoom = (e: E, k: number) => { e.style.transform = `translate(${720 - 720 * cover * k}px,${450 - 450 * cover * k}px) scale(${cover * k})`; };

  async function fetchFlight(all: HTMLImageElement[]) {
    for (let n = 0; n < FLIGHT; n += 4) await Promise.all(flightOrder.slice(n, n + 4).map((i) => { all[i].src = url(`/flight/${String(i).padStart(2, "0")}.webp`); return all[i].decode().then(() => { got[i] = true; wake(); }, () => { /* the ones around it stand in */ }); }));
  }
  const got: boolean[] = [], nearest = (f: number) => { for (let d = 0; d < FLIGHT; d++) { if (got[f - d]) return f - d; if (got[f + d]) return f + d; } return -1; };

  /* phones and portrait tablets get the stacked page, with its own scroll scenes (ride.ts); reduced motion gets the stage without the film */
  function layout() {
    const w = html.clientWidth, h = innerHeight, next = w < 900 || w / h < 1.15 ? "stack" : calm.matches ? "still" : "film";
    if (next !== mode) {
      mode = next; html.classList.toggle("staged", next !== "stack"); html.classList.toggle("film-on", next === "film"); html.classList.toggle("still-on", next === "still");
      [...Object.values(view), ...Object.values(el), ...passes, ...frames, ...rows].forEach((e) => { for (const p of ["transform", "transform-origin", "--dark", "opacity", "visibility", "filter", "pointer-events", "--lit"]) e.style.removeProperty(p); });
      Strings.pose(0, rows.map(() => 1)); place(current);
      if (next === "film" && !reel) { const load = () => { reel = Array.from({ length: FLIGHT }, () => { const m = new Image(); m.decoding = "async"; return m; }); void fetchFlight(reel); }; document.readyState === "complete" ? load() : addEventListener("load", load, { once: true }); }
      frame = -1;
    }
    if (mode === "film") { const s = Math.min(w / 1440, h / 900); cover = Math.max(1, w / s / 1440, h / s / 900); wide = Math.max(1, w / s / 2160, h / s / 900); low = Math.round((h / s - 900) / 2); html.style.setProperty("--low", low + "px"); html.style.setProperty("--s", String(s)); html.style.setProperty("--bar", String(Math.max(.75, Math.min(1.15, s)))); unit = h * .82; extra = steps() * STEP; html.style.setProperty("--film", (END + extra + LIGHTS) * unit + h + "px"); setPegs(SECTIONS.map(([id]) => film.offsetTop + scrollOf(STOP[id]) * unit), (END + extra + LIGHTS) * unit); }
    if (mode === "film") [el.skillTitle, el.skillFilters, ...rows].forEach((e) => spots.set(e, [e.offsetLeft, e.offsetTop]));
    if (mode === "still") { html.style.setProperty("--s", String(w / 1440)); html.style.setProperty("--bar", String(Math.max(.75, Math.min(1.15, w / 1440)))); }
    if (mode !== "stack") rows.forEach((r) => { const t = $(".tools", r); t.style.zoom = ""; if (t.scrollWidth > 1010) t.style.zoom = String(1010 / t.scrollWidth); }); else rows.forEach((r) => { $(".tools", r).style.zoom = ""; });
    if (!document.activeElement?.matches("input, textarea")) ride(mode === "stack" && !calm.matches && w / h < .9 && h >= 440); Strings.measure(); wake();   // a keyboard sliding up is not a new screen
  }

  /* the film stands still at the shelf for as long as it takes to scroll through the records, and at the awards while they light up:
     pos is where the scroll is, now is the moment of the film that belongs to it */
  const moment = (at: number) => { if (at <= SHELF) return at; const t = Math.max(SHELF, at - extra); return t <= WALL ? t : Math.max(WALL, t - LIGHTS); }, scrollOf = (t: number) => t + (t > SHELF ? extra : 0) + (t > WALL ? LIGHTS : 0);
  const go = (at: number, smooth = false) => { if (!smooth) { pos = want = at; now = before = moment(at); fallen = now > 6.03 ? 1 : 0; wake(); } scrollTo({ top: film.offsetTop + at * unit, behavior: smooth ? "smooth" : "instant" }); };
  const steps = () => $$(".lp:not([hidden])").length - 1;   // the last album is the visitor's own
  function browse() {
    covers.playing = now > 5.98; run();
  }
  covers.rail = () => { if (mode === "stack") return rideRail(); const n = steps(); return mode === "film" && n ? { top: film.offsetTop + SHELF * unit, each: STEP * unit, n } : null; };
  covers.picked = (i, sorted) => {
    if (mode === "stack") return ridePicked(i, sorted); if (mode !== "film" || !sorted) return false;
    const was = extra, at = pos; layout(); go(at < SHELF - .3 ? at : at < SHELF + was ? SHELF + covers.place(i) * STEP : at - was + extra); covers.sync(); place(i); browse(); return true;
  };

  const swings = [...passes, ...frames].map((e, i) => { const p = i < passes.length; return { e, p, n: p ? i : i - passes.length, a: 0, v: 0, k: p ? 46 + i * 7 : 90 + (i % 3) * 14, g: p ? 1 : .22 }; });
  swings.forEach((o) => o.e.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse" || mode !== "film") return; o.v += (e.movementX < 0 ? 1 : -1) * (o.p ? 46 : 16); wake(); if (o.p) play("pass", .45, 250); }));   // brushing past sets them swinging
  const SMALL = { x: 317.5, y: 716.8, w: .999, h: .37, scale: 1.56 }, BIG = { x: 350, y: 690.4 };   // the middle of the record on the shelf and close up. It is the same turntable, scale times larger
  const RAIL = 94;   // how high the rail over the certificate hangs
  const K = 1600 / 560, C = [720, 632];   // the stage picture was taken from the spot where the flight starts, so zooming to this point joins the two

  function draw(dt: number) {
    const speed = now - before, was = before, past = (t: number) => was < t && now >= t, crossed = (t: number) => was < t !== now < t;
    if (Math.abs(speed) < .4) { if (past(9.2)) play("pass", .7, 900); if (past(13.5)) play("light", .7, 900); if (past(16.2)) play("envelope", .8, 1400); if (past(16.95)) play("press", .8, 900); if (past(18)) play("tear", .9, 900); }
    before = now;
    /* 1. from the audience to the piano */
    const z = ease(part(.12, 1.7)), k = Math.pow(K, z), e = (k - 1) / (K - 1), m = mix(wide, cover, e), t = part(.05, .75);
    el.hero.style.transform = `translate(${720 + (mix(C[0], 720, e) - 720 - C[0] * k) * m}px,${450 + (mix(C[1], 450, e) - 450 - C[1] * k) * m}px) scale(${k * m})`; el.crowd.style.transform = `translateY(${60 * e}px) scale(${1 + .8 * e})`;   // the front rows are closer, so they pass faster
    el.title.style.transform = `translateY(${-170 * ease(t)}px) scale(${1 + .25 * t})`; show(el.title, 1 - ease(clamp(t * 1.25))); show(view.home, 1 - part(1.72, 1.8));
    /* 2. the flight over the piano, then the desk */
    const at = picture(part(1.76, 3)), f = nearest(at); if (Math.abs(speed) < .4) { if (shot < 17 && at >= 17) play("lid", .7, 900); if (shot < 28 && at >= 28) play("cup", .6, 900); } shot = at;   // the lid shuts, the cup is set down
     if (reel && f >= 0 && f !== frame) { pen.drawImage(reel[f], 0, 0, 1280, 720); frame = f; }
    show(el.still, reel && frame >= 0 ? part(2.96, 3.1) : 1); show(el.veil, part(2.5, 3)); const s = ease(part(2.72, 3.12)); show(el.say, s); el.say.style.transform = `translateX(${(s - 1) * 60}px)`;
    /* 3. the wall with the shelf rises from below, the way the page is moving, and the records slide along it */
    const up = glide(part(3.7, 4.85)); zoom(el.desk, 1 + .1 * up); view.about.style.transform = `translateY(${-up * 980}px)`; show(view.about, up >= 1 ? 0 : ease(part(1.35, 1.66)));
    const p = part(6, 7.35), pan = glide(part(8.6, 9.8)), back = ease(part(8.6, 9.5));
    el.walk.style.transform = `translateY(${(1 - up) * 980}px)`; el.walk.style.setProperty("--roof", (1 - ease(clamp((up - .6) / .4))).toFixed(3)); show(el.walk, up > 0 && pan < 1 ? 1 : 0);
    el.rack.classList.toggle("tucked", now < 5); el.rack.style.transform = `translateX(${(1 - ease(part(4.2, 4.95))) * 260}px)`;
    /* 4. the disc drops onto the turntable, the camera moves in, the lid opens on the project */
    const push = ease(clamp((p - .34) / .44)), swap = ease(clamp((p - .5) / .2)), grow = mix(1, SMALL.scale, push), cx = mix(SMALL.x, BIG.x, push), cy = mix(SMALL.y, BIG.y, push);
    el.wall.style.transformOrigin = `${BIG.x + 280}px ${BIG.y}px`; el.wall.style.transform = `scale(${1 + .25 * push * (1 - back)})`; el.wall.style.filter = push > 0 && back < 1 ? `brightness(${1 - .58 * push * (1 - back)})` : "";
    el.shelf.style.transform = `translate(${cx - SMALL.x * grow}px,${cy - SMALL.y * grow}px) scale(${grow})`; show(el.shelf, 1 - swap); show(el.pick, (1 - clamp(p * 5)) * ease(part(4.85, 5.2)));
    /* once it leaves the sleeve it falls by itself, so it never hangs in the air when scrolling pauses */
    const down = p > .02; falling = fallen !== (down ? 1 : 0); const landed = fallen; fallen = Math.max(clamp(fallen + (down ? dt : -dt) / .62), clamp((p - .3) / .15)); if (landed < .9 && fallen >= .9 && down) play("needle", 1, 900);
    const fall = fallen, drop = ease(clamp(fall * 1.15)), gravity = fall < .82 ? (fall / .82) ** 2 : 1 - .045 * Math.sin(Math.PI * (fall - .82) / .18), flying = fallen > 0 && swap < 1; el.rack.classList.toggle("lifted", fallen > 0); el.fly.style.visibility = flying ? "visible" : "hidden"; el.fly.style.opacity = "1";
    if (flying) { const x = mix(453, SMALL.x, drop), y = mix(334, SMALL.y, gravity); el.fly.style.transform = `translate(${cx + (x - SMALL.x) * grow}px,${cy + (y - SMALL.y) * grow}px) scale(${mix(.92, SMALL.w, drop) * grow},${mix(1, SMALL.h, drop) * grow}) rotate(${60 + 80 * drop}deg)`; el.flyLabel.style.opacity = "1"; }
    show(el.peg, fallen >= .98 && swap < 1 ? 1 : 0); el.peg.style.transform = `translate(${cx}px,${cy}px) scale(${grow})`;
    const shrink = grow / SMALL.scale; el.deck.style.transform = `translate(${cx - BIG.x * shrink}px,${cy - BIG.y * shrink}px) scale(${shrink})`; show(view.player, pan < 1 ? swap : 0); el.dusk.style.opacity = "" + swap * (1 - pan);
    const open = ease(clamp((p - .6) / .34)); el.lid.style.transform = open < 1 ? `perspective(2400px) rotateX(${(open - 1) * 88}deg)` : ""; show(el.lid, clamp(open * 6));
    const talk = ease(clamp((p - .8) / .2)) * (1 - clamp(pan * 4)); show(el.playText, talk); show(el.change, talk); el.playText.style.transform = el.change.style.transform = `translateX(${(1 - talk) * 50}px)`;
    /* 5. along the wall to the backstage rail, then between the passes */
    view.projects.style.transform = view.player.style.transform = `translateX(${-1440 * pan}px)`;
    const go = ease(part(10.55, 11.55)); view.experience.style.transform = `translateX(${1760 * (1 - pan)}px)`; show(view.experience, pan > 0 && go < 1 ? 1 : 0);   // it starts further off than the player is wide, so it never covers the text
    el.rail.style.transform = `scale(${1 + 1.1 * go})`; el.rail.style.opacity = "" + (1 - clamp(go * 1.7)); show(el.expTitle, 1 - clamp(go * 4));
    /* the passes and the certificate hang and swing with the movement of the camera */
    const mid = (passes.length - 1) / 2;
    swings.forEach((o) => {
      const kick = o.p ? speed * 34 * (go > 0 ? .3 : 1) * (o.n % 2 ? -1 : 1) : speed * 30;
      for (let n = 0; n < 2; n++) { o.v += (-o.k * o.a - 3.1 * o.v) * dt / 2 + kick * o.g * .8; o.a += o.v * dt / 2; }
      o.a = Math.max(-16, Math.min(16, o.a)); if (!speed && Math.abs(o.a) < .02 && Math.abs(o.v) < .1) o.a = o.v = 0;
      if (!o.p) { o.e.style.transform = `rotate(${o.a.toFixed(2)}deg)`; return; }
      const g = Math.pow(go, 1.5), side = o.n - mid, centre = Math.abs(side) < .5;
      o.e.style.transform = `translate(${(centre ? 60 : Math.sign(side) * 980) * g}px,${(centre ? -1150 : -120) * g}px) scale(${1 + 1.5 * g}) rotate(${o.a.toFixed(2)}deg)`; o.e.style.opacity = "" + (1 - clamp((go - (centre ? .34 : .5)) * 4));
    });
    /* 6. the strings: drawn out as you arrive and plucked one by one as you scroll. Then the camera pulls back from them:
       everything shrinks towards the rail over the certificate, until the six strings are that rail */
    const out = ease(part(12.95, 13.9)), far = 1 - out, left = 1 - ease(clamp(out * 1.7)), words = ease(part(10.85, 11.65)) * left;
    const pull = (e: E, side = 0) => { const [x, y] = spots.get(e)!; e.style.transformOrigin = `${720 - x}px ${RAIL - y}px`; e.style.transform = `translateX(${side}px) scale(${far})`; };
    pull(el.skillTitle); pull(el.skillFilters);
    show(view.skills, go > .25 && now < 14.3 ? clamp((go - .25) * 3) * (1 - part(14, 14.3)) : 0); el.glow.style.opacity = "" + (1 - clamp(out * 1.3)); el.skillTitle.style.opacity = el.skillFilters.style.opacity = "" + words;
    rows.forEach((r, i) => { const q = ease(part(11.1 + i * .07, 11.55 + i * .07)); r.style.opacity = "" + q * left; pull(r, (1 - q) * 120); });
    Strings.pose(out, rows.map((_, i) => .02 + .98 * ease(part(10.8 + i * .06, 11.4 + i * .06))));
    const pace = Math.abs(speed)
    if (go > .3 && pace < .16) for (const start of [11.62, 12.35]) rows.forEach((_, i) => { if (crossed(start + i * .09)) Strings.pluck(i, 9 + Math.min(6, pace * 120)); });
    if (out > 0 && out < 1 && pace > .012) rows.forEach((_, i) => Strings.strike(i, Math.min(5, pace * 90) * far, false));   // they hum while they draw together
    /* 7. the awards */
    const settle = ease(part(13.4, 14.35)), dive = ease(part(15.1, 16.2));   // the lamps on the rail come on, and their light runs down the wall
    view.awards.style.transformOrigin = dive > 0 ? "720px 658px" : `720px ${RAIL}px`; view.awards.style.transform = `scale(${mix(1.18, 1, settle) + 2.6 * dive})`; show(view.awards, now > 13.4 ? 1 - clamp((dive - .42) * 2.4) : 0);
    view.awards.style.setProperty("--dark", mix(-460, 960, ease(part(13.38, 14.3))).toFixed(1) + "px"); if (past(13.9)) swings.forEach((o) => { if (!o.p) o.v += 7; });
    /* the light over the certificate comes up, and stays on until the ticket */
    frames[0].style.setProperty("--lit", ease(clamp((pos - extra - WALL) / LIGHTS / .6)).toFixed(3));
    /* 8. through the wall into the hall, where the ticket is handed over: a sealed envelope slides up from behind the piano,
       opens, and slides back down, leaving the ticket on the music desk. Then the stub tears off. */
    const h = ease(clamp((dive - .3) / .7)), rise = ease(part(16.05, 16.75)), unseal = ease(part(16.8, 17.25)), leave = ease(part(17.25, 17.85)), tear = ease(part(17.95, 18.35));
    const EDGE = 787, LEDGE = 745, fill = Math.max(cover, (900 - LEDGE) / (900 - EDGE), (LEDGE + 2 * low) / EDGE) * mix(1.22, 1, h);   // the piano's edge: where it is in the picture, and where it stands on the stage
    show(view.contact, dive > 0 ? 1 : 0); view.contact.style.transform = low ? `translateY(${low}px)` : ""; show(el.hall, h); el.hallFront.style.opacity = "" + h;
    el.hall.style.transformOrigin = el.hallFront.style.transformOrigin = `720px ${EDGE}px`; el.hall.style.transform = el.hallFront.style.transform = `translateY(${LEDGE - EDGE}px) scale(${fill})`;
    el.restBack.style.opacity = "" + h; el.restBack.style.transformOrigin = `670px ${LEDGE - 296}px`; el.restBack.style.transform = `scale(${mix(1.22, 1, h)})`;
    const sunk = 580 * (1 - rise) + 400 * leave, there = rise > 0 && leave < 1, open_ = unseal * 180;
    for (const e of [el.envBack, el.envFront, el.flap]) e.style.visibility = there ? "visible" : "hidden";
    el.envBack.style.transform = el.envFront.style.transform = `translateY(${sunk}px)`;
    el.flap.style.transform = `translateY(${sunk}px) perspective(1500px) rotateX(${open_}deg)`; el.flap.style.zIndex = open_ > 90 ? "1" : "4";
    show(el.ticket, rise > 0 ? 1 : 0); el.ticket.style.transform = `translate(${-32 * tear}px,${580 * (1 - rise) + 36 * (1 - leave) - 34 * Math.sin(Math.PI * clamp(leave * 1.02))}px)`;
    el.stub.style.transform = `translate(${30 * tear}px,0) rotate(${6 * tear}deg)`; show(el.touch, part(17.5, 17.85)); show(el.credit, part(17.9, 18.25));
    /* only the section in view can be clicked */
    const on: Record<Place, boolean> = { home: now < .8, about: now > 2.6 && now < 4, projects: now > 4.7 && now < 6.5, player: now > 6.9 && now < 9, experience: now > 9.3 && now < 10.7, skills: now > 11.3 && now < 13.1, awards: now > 14.2 && now < 15.2, contact: now > 17.5 };
    for (const id of Object.keys(on) as Place[]) view[id].style.pointerEvents = on[id] ? "" : "none";
    const here = now < 1.6 ? "home" : now < 4.3 ? "about" : now < 9.2 ? "projects" : now < 11 ? "experience" : now < 13.5 ? "skills" : now < 15.7 ? "awards" : "contact";
    if (here !== shownHere) { shownHere = here; tell(here); $$<HTMLAnchorElement>(".site nav a").forEach((a) => a.toggleAttribute("aria-current", a.hash === "#" + here)); }
  }
  /* phones: the ticket waits below until it scrolls into view */
  new IntersectionObserver((seen) => { if (seen.some((x) => x.isIntersecting)) view.contact.classList.remove("waiting"); else if (mode === "stack" && !html.classList.contains("ride")) view.contact.classList.add("waiting"); }, { threshold: .35 }).observe(view.contact);
  function loop(t: number) {
    awake = 0; if (mode !== "film") return;
    const dt = t - clock > 200 ? .016 : Math.min(.04, (t - clock) / 1000 || .016); clock = t; want = clamp(-film.getBoundingClientRect().top / ((END + extra + LIGHTS) * unit)) * (END + extra + LIGHTS);
    const from = pos; pos += (want - pos) * (1 - Math.exp(-dt * 7)); if (Math.abs(want - pos) < .0004) pos = want; now = moment(pos); browse(); draw(dt);
    if (pos !== from || pos !== want || falling || swings.some((o) => o.a || o.v)) wake();
  }
  /* the film only runs while something moves; any of these wakes it */
  function wake() { if (!awake && mode === "film") awake = requestAnimationFrame(loop); }
  addEventListener("scroll", wake, { passive: true }); document.addEventListener("click", wake); addEventListener("keydown", wake);

  /* links: #skills goes to a section, #projects/siklo also puts that record on show */
  function travel(hash: string, smooth: boolean) {
    const [name, slug] = hash.replace("#", "").split("/"); if (!(name in STOP)) return false; const id = name as Place;
    const n = PROJECTS.findIndex((p) => p.slug === slug); if (n >= 0) place(n);
    covers.rest(smooth ? 1600 : 400); if (mode === "stack" && rideTo(id, smooth)) return true;
    if (mode === "film") go(scrollOf(STOP[id]) + (id === "projects" ? covers.place(current) * STEP : 0), smooth);
    else if (stop(id) !== null) scrollTo({ top: stop(id)!, behavior: smooth ? "smooth" : "instant" });
    else view[id].scrollIntoView({ behavior: smooth && !calm.matches ? "smooth" : "instant" });
    return true;
  }
  document.addEventListener("click", (e) => { const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]'); if (a && travel(a.hash, true)) { e.preventDefault(); history.replaceState(null, "", a.hash); } });
  addEventListener("hashchange", () => travel(location.hash, false));
  addEventListener("resize", layout); calm.addEventListener("change", layout); document.fonts.ready.then(layout);
  layout(); if (location.hash) travel(location.hash, false);
  wake();
  window.jumpTo = (t) => go(scrollOf(t));   // handy when testing: jumpTo(11.5)
}
