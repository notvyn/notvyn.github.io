/* The request letter. With PROFILE.formLink filled in, it sends straight to your inbox.
   Without it, it opens the visitor's own email app with the message already written. */
import { $, $$ } from "./dom";
import { play } from "./sound";

const box = $<HTMLDialogElement>("#request"), form = $<HTMLFormElement>("form", box), done = $(".request-done", box);
const note = $(".request-note", box), send = $<HTMLButtonElement>("[type=submit]", box), sendText = $(".send-text", send), sendWords = sendText.textContent;
const email = form.dataset.email!, arrow = document.querySelector("#cursor");
const kind = () => String(new FormData(form).get("request"));

function open(e: Event) { e.preventDefault(); if (arrow) { box.append(arrow); arrow.classList.remove("writing"); } box.showModal(); grow(); }   // an open dialog covers everything, so the arrow moves inside it
$$("[data-request]").forEach((a) => a.addEventListener("click", open));
$$("[data-close]", box).forEach((b) => b.addEventListener("click", () => box.close()));
box.addEventListener("pointerdown", (e) => { if (e.target === box && e.offsetX < box.clientWidth) box.close(); });
box.addEventListener("close", () => { if (arrow) document.body.append(arrow); if (!done.hidden) edit(); });

function edit() { done.hidden = true; form.hidden = false; grow(); }
$("[data-back]", box).addEventListener("click", () => { edit(); $("textarea", form).focus(); });

/* The idea starts beside its label, on the same line, and the paper gets longer as it fills up */
const idea = $<HTMLTextAreaElement>("textarea", form);
function grow() { idea.parentElement!.style.setProperty("--indent", $(".idea label", form).offsetWidth + 8 + "px"); idea.style.height = "auto"; idea.style.height = idea.scrollHeight + "px"; }
idea.addEventListener("input", grow); addEventListener("resize", () => { if (box.open) grow(); }); void document.fonts.ready.then(grow);

/* "Build a project" and "Hire me" ask slightly different things */
function swap() {
  $$("[data-for]", form).forEach((l) => { l.hidden = l.dataset.for !== kind(); $<HTMLInputElement>("input", l).disabled = l.hidden; });
  $(".idea label", form).textContent = kind() === "Hire me" ? "A little about it:" : "Here’s the idea:"; grow();
}
$$("[name=request]", form).forEach((r) => r.addEventListener("change", swap)); swap();   // browsers remember the choice after a reload

/* ---- the blanks ---- */
type Box = HTMLInputElement | HTMLTextAreaElement;
const fields = $$<HTMLElement>(".field", form).map((row) => ({ row, input: $<Box>("input, textarea", row), help: $("small", row) }));
/** What is wrong with a field, in words. Empty means it is fine. */
function problem(input: Box) {
  const empty = !input.value.trim(); if (!input.required) return "";
  if (input.name === "email") return empty ? "Needed so I can reply" : input.validity.valid && /\.[^.\s]{2,}$/.test(input.value.trim()) ? "" : "Try name@example.com";
  return empty ? input.name === "name" ? "Please add your name" : "A few words, please" : "";
}
function check(f: typeof fields[number], strict: boolean) {
  const words = f.input.disabled ? "" : problem(f.input), wrong = !!words && (strict || !!f.input.value.trim());
  f.help.textContent = wrong ? words : ""; f.row.classList.toggle("wrong", wrong);
  f.input.setAttribute("aria-invalid", String(wrong)); return !wrong;
}
fields.forEach((f) => {
  f.input.addEventListener("blur", () => { if (box.open) check(f, f.row.classList.contains("wrong")); });
  f.input.addEventListener("input", () => { if (f.row.classList.contains("wrong")) check(f, true); });   // fixes show at once
});
/* over a line of writing the arrow becomes a pen */
if (arrow) box.addEventListener("pointermove", (e) => arrow.classList.toggle("writing", !!(e.target as Element).closest(".field input, textarea")));

function finish(title: string, text: string, sent: boolean) {
  $("h2", done).textContent = title; $("p", done).textContent = text; form.hidden = true; done.hidden = false;
  $("[data-copy]", done).hidden = $("[data-back]", done).hidden = sent; $("[data-close]", done).hidden = !sent; done.focus();
}
const lines = () => [...new FormData(form)].filter(([k, v]) => k !== "_gotcha" && k !== "message" && v).map(([k, v]) => `${k[0].toUpperCase()}${k.slice(1).replace(/_/g, " ")}: ${v}`).join("\n") + "\n\n" + new FormData(form).get("message");
const subject = () => `${kind() === "Hire me" ? "Job" : "Project"} request from ${new FormData(form).get("name")}`;

form.addEventListener("submit", async (e) => {
  e.preventDefault(); note.textContent = "";
  const wrong = fields.filter((f) => !check(f, true)); if (wrong.length) { wrong[0].input.focus(); return; }
  play("press", .9);
  if (!("direct" in form.dataset)) {
    location.href = `mailto:${email}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(lines().replace(/\n/g, "\r\n"))}`;
    finish("One step left.", `Your email app should open with the message written. Press send there. If nothing opened, copy the message and email it to ${email}.`, false); return;
  }
  const data = new FormData(form); data.set("subject", subject()); send.disabled = true; sendText.textContent = "Sending";
  try {
    const answer = await fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } }); if (!answer.ok) { note.textContent = `The form service didn’t accept your request. Please email ${email} instead.`; throw new Error(String(answer.status)); }
    const to = String(data.get("email")); form.reset(); swap(); finish("Sealed and sent.", `Thank you. I’ll reply to ${to}.`, true);
  } catch { note.textContent ||= `Your request wasn’t sent. Check your connection and try again, or email ${email}.`; }
  send.disabled = false; sendText.textContent = sendWords;
});

$("[data-copy]", done).addEventListener("click", async (e) => {
  const b = e.currentTarget as HTMLElement;
  try { await navigator.clipboard.writeText(lines()); b.textContent = "Copied"; } catch { b.textContent = "Couldn’t copy"; }
  setTimeout(() => { b.textContent = "Copy the message"; }, 2000);
});
