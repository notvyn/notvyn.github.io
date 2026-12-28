import { $, $$, staged } from "./dom";
import { play } from "./sound";

/* Clicking a pass turns it round to the photo on its back. One is turned at a time. */
const turned = (pass: Element, on: boolean) => { pass.classList.toggle("turned", on); $(".turn", pass).setAttribute("aria-pressed", String(on)); };
const passes = $$(".pass").filter((p) => $(".turn", p));
passes.forEach((pass) => $(".turn", pass).addEventListener("click", () => {
  const on = !pass.classList.contains("turned"); passes.forEach((p) => turned(p, p === pass && on));
  if (staged()) play("pass", .7);   // on phones touch.ts plays it, with a swing
}));
addEventListener("keydown", (e) => { if (e.key === "Escape") passes.forEach((p) => turned(p, false)); });
