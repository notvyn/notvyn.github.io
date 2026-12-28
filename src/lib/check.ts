/* Runs while the site builds. Stops with a plain message when content.ts points at something that isn't there. */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { AWARDS, EXPERIENCE, INVITE, PROFILE, PROJECTS, SKILLS } from "../content";

export function checkContent() {
  const problems: string[] = [], slugs = PROJECTS.map((p) => p.slug);
  const file = (path: string | undefined, where: string) => { if (path && !/^https?:/.test(path) && !existsSync(join(process.cwd(), "public", path))) problems.push(`${where}: public${path.startsWith("/") ? "" : "/"}${path} doesn't exist`); };
  slugs.forEach((s, i) => { if (slugs.indexOf(s) !== i) problems.push(`Two projects share the slug "${s}"`); if (!/^[a-z0-9-]+$/.test(s)) problems.push(`"${s}" can only use small letters, numbers and dashes`); });
  for (const p of PROJECTS) { file(p.cover, p.name + " cover"); p.shots.forEach((m) => file(m.src, p.name + " screenshot")); p.parts.forEach((m) => file(m.image, `${p.name}, ${m.title}`)); }
  file(INVITE.cover, INVITE.name + " cover");
  for (const g of SKILLS) for (const [name, ...by] of g.items) for (const s of by) if (!slugs.includes(s)) problems.push(`Skill "${name}" mentions "${s}", which isn't a project slug`);
  if (PROFILE.formLink && !PROFILE.formLink.startsWith("https://")) problems.push("PROFILE.formLink must be a full link that starts with https://");
  EXPERIENCE.forEach((e) => file(e.photo?.src, e.role + " photo"));
  AWARDS.forEach((a) => { if (a.proof && !/^(https:\/\/|\/)/.test(a.proof)) problems.push(`${a.name}: proof must start with https:// or /certificates/`); else file(a.proof, a.name + " proof"); }); file(PROFILE.resume, "Résumé");
  if (problems.length) throw new Error("\n\nFix these in src/content.ts:\n- " + problems.join("\n- ") + "\n");
}
