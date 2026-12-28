/* The piano-key arrow (public/scene/cursor.webp). It grows and lights up over anything clickable, dips on a click,
   and over the special things a word says what a click will do. */
import { $, calm, root } from "./dom";

const el = document.querySelector<HTMLElement>("#cursor"), mouse = matchMedia("(hover: hover) and (pointer: fine)");
const WORDS: [string, string][] = [["[data-sound]", "Sound"], [".lp:not(.now)", "Pull out"], ["a.award", "See proof"], [".string .group", "Strike"], [".thumbs button", "Show"], [".others button", "Play"]];

if (el && mouse.matches) {
  const word = $("span", el); let x = 0, y = 0, tx = 0, ty = 0, seen = false, raf = 0, over: Element | null = null;
  const look = (t: Element | null) => {
    const hit = t?.closest("a, button") ?? null; if (hit === over && !hit?.matches(".lp")) return; over = hit;
    el.classList.toggle("on-link", !!hit); const w = hit && WORDS.find(([s]) => hit.matches(s)); el.classList.toggle("has-word", !!w); if (w) word.textContent = w[1];
  };
  const follow = () => {
    raf = 0; const dx = x - tx, dy = y - ty; tx += dx * .22; ty += dy * .22;
    if (calm.matches) { tx = x; ty = y; }
    el.style.transform = `translate(${x}px,${y}px)`; word.style.translate = `${(tx - x).toFixed(1)}px ${(ty - y).toFixed(1)}px`;
    if (Math.abs(dx) + Math.abs(dy) > .2) raf = requestAnimationFrame(follow);
  };
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY;
    if (!seen) { seen = true; tx = x; ty = y; root.classList.add("cursor-on"); }
    el.classList.remove("away"); look(e.target as Element); if (!raf) raf = requestAnimationFrame(follow);
  }, { passive: true });
  const again = () => { if (seen) look(document.elementFromPoint(x, y)); }; let settle = 0;
  addEventListener("scroll", () => { again(); clearTimeout(settle); settle = window.setTimeout(again, 900); }, { passive: true });   // the camera glides on after scrolling stops
  addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") { root.classList.remove("cursor-on"); seen = false; return; } el.classList.add("down"); });
  addEventListener("pointerup", () => { el.classList.remove("down"); clearTimeout(settle); settle = window.setTimeout(() => { over = el; again(); }, 950); requestAnimationFrame(() => { if (seen) { over = el; look(document.elementFromPoint(x, y)); } }); });
  root.addEventListener("mouseleave", () => el.classList.add("away"));
}
