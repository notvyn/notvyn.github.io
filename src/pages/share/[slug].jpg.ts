/* Draws the picture people see when they share a project link: the record cover on its own colour. */
import type { APIRoute } from "astro";
import { join } from "node:path";
import sharp from "sharp";
import { PROJECTS } from "../../content";
import { checkContent } from "../../lib/check";
import type { Project } from "../../lib/types";

export const getStaticPaths = () => (checkContent(), PROJECTS).map((project) => ({ params: { slug: project.slug }, props: { project } }));
export const GET: APIRoute<{ project: Project }> = async ({ props: { project } }) => {
  const at = (p: string) => join(process.cwd(), "public", p);
  const cover = await sharp(at(project.cover)).resize(470, 470, { fit: "fill" }).toBuffer(), disc = await sharp(at("scene/vinyl.webp")).resize(446, 446).toBuffer();
  const back = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><radialGradient id="g" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="${project.color}"/><stop offset="1" stop-color="#0b0604"/></radialGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>`);
  const picture = await sharp(back).composite([{ input: disc, left: 500, top: 92 }, { input: cover, left: 254, top: 80 }]).jpeg({ quality: 86 }).toBuffer();
  return new Response(new Uint8Array(picture), { headers: { "Content-Type": "image/jpeg" } });
};
