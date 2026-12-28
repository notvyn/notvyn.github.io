import type { LogoName } from "./logos";

export interface Profile {
  firstNames: string; lastName: string; headline: string; intro: string; about: string; location: string;
  github: string; email: string; formLink: string; resume: string;
  logo: LogoName; opening: boolean; cursor: boolean;
}
export interface Role { role: string; group: string; text: string; /** On the back of the pass. The caption is one short line */ photo?: { src: string; caption: string } }
/** A skill's name, followed by the slugs of the projects that use it */
export type Skill = [name: string, ...projects: string[]];
export interface SkillGroup { group: string; items: Skill[] }
export interface Shot { src: string; alt: string }
export interface Part { title: string; text: string; image?: string; alt?: string }
export interface Project {
  slug: string; name: string; type: string; color: `#${string}`; cover: string; line: string; summary: string;
  role: string; team: string; tools: string[]; problem: string; did: string; status?: string;
  shots: Shot[]; parts: Part[]; credits: string; links: [label: string, address: string][];
}
export interface Invite { name: string; color: `#${string}`; cover: string; line: string; button: string }
/** proof: a post, news story or scan that shows the award is real. Leave it empty if there is none yet */
export interface Award { name: string; result: string; proof: string }
