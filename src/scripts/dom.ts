type El = HTMLElement;
export const $ = <T extends Element = El>(s: string, from: ParentNode = document) => from.querySelector<T>(s)!;
export const $$ = <T extends Element = El>(s: string, from: ParentNode = document) => [...from.querySelectorAll<T>(s)];
export const root = document.documentElement;
export const calm = matchMedia("(prefers-reduced-motion: reduce)");
/** Slides a sideways row until one of its buttons is in the middle */
export const centre = (e: El) => { const row = e.parentElement!; row.scrollTo({ left: e.offsetLeft - row.offsetLeft - (row.clientWidth - e.offsetWidth) / 2, behavior: calm.matches ? "auto" : "smooth" }); };
/** A short tap you can feel, on phones that have it */
export const buzz = (ms = 8) => { if (!calm.matches && matchMedia("(pointer: coarse)").matches) navigator.vibrate?.(ms); };
export const staged = () => root.classList.contains("staged");
