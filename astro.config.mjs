import { defineConfig } from "astro/config";

// The full address of the live site. Link previews and the canonical address need it.
// GitHub Pages fills in both values by itself (see .github/workflows/deploy.yml).
export default defineConfig({
  site: process.env.SITE_URL || "https://notvyn.github.io",
  base: process.env.SITE_BASE || "/",
  trailingSlash: "ignore",
  prefetch: { prefetchAll: true },   // pages load as soon as the pointer rests on their link
});
