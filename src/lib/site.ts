import type { Project } from "./types";

/** Adds the site's base folder, so the same path works at a domain root and under /repository-name/ */
export const url = (path: string) => /^(https?:|mailto:|#)/.test(path) ? path : import.meta.env.BASE_URL.replace(/\/$/, "") + "/" + path.replace(/^\//, "");
export const pageOf = (p: Project) => url(`/projects/${p.slug}/`);
export const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src);

/** The scroll on large screens (scripts/film.ts): its length, where the shelf holds still, how much of the scroll each record gets,
    and where the awards wall holds still while its lights come on, and for how long */
export const FILM = { end: 18.4, shelf: 5.4, step: .4, wall: 14.5, lights: 1.4 };

export const SECTIONS = [["home", "Home"], ["about", "About"], ["projects", "Projects"], ["experience", "Experience"], ["skills", "Skills"], ["awards", "Awards"], ["contact", "Contact"]] as const;
/** The links in the menu. Home is the logo, and the awards are only reached by scrolling or by their peg */
export const MENU = SECTIONS.filter(([id]) => id !== "home" && id !== "awards");
