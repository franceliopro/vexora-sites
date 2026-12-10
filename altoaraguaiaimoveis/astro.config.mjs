import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import tailwindcss from "@tailwindcss/vite";

const site = process.env.PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://altoaraguaiaimoveis.com.br";

export default defineConfig({
  site,
  output: "server",
  adapter: cloudflare({
    imageService: "passthrough",
    prerenderEnvironment: "node",
  }),
  // Admin sessions live in D1; do not auto-provision Astro's KV session store.
  session: false,
  trailingSlash: "always",
  compressHTML: true,
  vite: {
    plugins: [tailwindcss()],
    build: {
      cssMinify: true,
    },
  },
});
