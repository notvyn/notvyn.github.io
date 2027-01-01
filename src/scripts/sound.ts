/* Music and sound effects. Silent until someone presses a "Sound" button; the choice is remembered.
   To use another recording, replace public/audio/gymnopedie.mp3. */
import { url } from "../lib/site";
import { $$, root } from "./dom";

const NAMES = ["string-1", "string-2", "string-3", "string-4", "string-5", "string-6", "tick", "press", "needle", "record", "tear", "pass", "light", "lid", "cup", "envelope", "open-low", "open-chord"] as const;
export type SoundName = typeof NAMES[number];
const MUSIC = .42, EFFECTS = .5;

let on = false, ctx: AudioContext | null = null, out: GainNode, music: HTMLAudioElement | null = null, fading = 0;
const clips = new Map<SoundName, AudioBuffer>(), last = new Map<SoundName, number>();
const keep = (k: string, v: string, where: Storage) => { try { where.setItem(k, v); } catch { /* private window */ } };
const recall = (k: string, where: Storage) => { try { return where.getItem(k); } catch { return null; } };

function fade(to: number, then?: () => void) {
  const id = ++fading, m = music!; let before = performance.now();
  const step = (t: number) => { if (id !== fading) return; const d = (t - before) / 1400 * MUSIC; before = t; const v = m.volume + Math.sign(to - m.volume) * Math.max(0, d); if (Math.abs(to - m.volume) <= d) { m.volume = to; then?.(); return; } m.volume = Math.min(1, Math.max(0, v)); requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function wake() {
  if (!ctx) {
    ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = EFFECTS; out.connect(ctx.destination);
    for (const n of NAMES) fetch(url(`/audio/${n}.mp3`)).then((r) => r.arrayBuffer()).then((b) => ctx!.decodeAudioData(b)).then((b) => clips.set(n, b)).catch(() => { /* the site works without it */ });
    music = new Audio(url("/audio/gymnopedie.mp3")); music.loop = true; music.volume = 0; music.currentTime = Number(recall("music-at", sessionStorage)) || 0;
  }
  void ctx.resume(); return music!.play().then(() => { fade(MUSIC); return true; }, () => false);
}
export function play(name: SoundName, volume = 1, gap = 60) {
  if (!on || !ctx || ctx.state !== "running") return; const clip = clips.get(name), now = performance.now(); if (!clip || now - (last.get(name) ?? -1e4) < gap) return;
  last.set(name, now); const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = clip; g.gain.value = volume; s.connect(g).connect(out); s.start();
}
function label() { root.classList.toggle("sound-on", on); $$("[data-sound]").forEach((b) => { b.setAttribute("aria-pressed", String(on)); }); }
export function setSound(next: boolean) {
  on = next; keep("sound", on ? "on" : "off", localStorage); label();
  if (on) void wake(); else if (music) fade(0, () => { music!.pause(); void ctx?.suspend(); });
}
$$("[data-sound]").forEach((b) => b.addEventListener("click", () => setSound(!on)));

/* Someone who chose sound before gets it back, as soon as the browser allows it */
if (recall("sound", localStorage) === "on") {
  on = true; label();
  const first = (e: Event) => { if ((e.target as Element | null)?.closest?.("[data-sound]")) { stop(); return; } if (on) void wake().then((ok) => { if (ok) stop(); }); else stop(); };
  const stop = () => { removeEventListener("pointerup", first); removeEventListener("keyup", first); };
  addEventListener("pointerup", first); addEventListener("keyup", first);
}
addEventListener("pagehide", () => { if (music && on) keep("music-at", String(music.currentTime), sessionStorage); });
document.addEventListener("visibilitychange", () => { if (!on || !ctx) return; if (document.hidden) { music!.pause(); void ctx.suspend(); } else void wake(); });

/* Small sounds for every link and button */
const PRESS = "a, button";
document.addEventListener("pointerover", (e) => { if (e.pointerType !== "mouse") return; const a = (e.target as Element).closest(PRESS); if (a && !a.contains(e.relatedTarget as Node | null)) play("tick", .3, 90); });
document.addEventListener("click", (e) => { const a = (e.target as Element).closest(PRESS); if (a && !a.matches(".lp, .group, .stub")) play("press", .7); });
