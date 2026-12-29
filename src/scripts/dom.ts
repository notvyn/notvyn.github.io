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
/** The flight over the piano has 50 pictures: two for every step up to 18, while the lid closes and things are set down, then one for every step up to 31 */
export const FLIGHT = 50;
/** Which picture belongs to a moment of the flight, from 0 to 1 */
export const picture = (at: number) => { const step = (at + at * at * (3 - 2 * at)) / 2 * 31; return step < 17.75 ? Math.round(step * 2) : 18 + Math.round(step); };
/** The order to fetch them in: every fourth first, so a quick scroll already has something to show, then the ones between */
export const flightOrder = [0, 2, 1, 3].flatMap((from) => Array.from({ length: Math.ceil((FLIGHT - from) / 4) }, (_, i) => i * 4 + from));
