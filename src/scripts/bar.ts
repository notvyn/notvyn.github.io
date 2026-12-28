/* The soft highlight in the top bar. It rests on the current section and glides to whichever link the pointer is on. */
import { $$ } from "./dom";

const nav = document.querySelector<HTMLElement>(".site nav");
if (nav) {
  const links = $$<HTMLAnchorElement>("a", nav); let over: HTMLAnchorElement | null = null;
  const rest = () => {
    const a = over ?? links.find((l) => l.hasAttribute("aria-current")); nav.classList.toggle("lit", !!a); if (!a) return;
    nav.style.setProperty("--x", a.offsetLeft + "px"); nav.style.setProperty("--w", a.offsetWidth + "px");
  };
  links.forEach((a) => { a.addEventListener("pointerenter", () => { over = a; rest(); }); a.addEventListener("focus", () => { over = a; rest(); }); a.addEventListener("blur", () => { over = null; rest(); }); });
  nav.addEventListener("pointerleave", () => { over = null; rest(); });
  new MutationObserver(rest).observe(nav, { subtree: true, attributeFilter: ["aria-current"] });
  addEventListener("resize", rest); void document.fonts.ready.then(rest); rest();
}
