import { defineConfig } from 'astro/config';

// Static site for Cloudflare Pages. Canonical production domain is
// homegardencs.com; previews are served from *.pages.dev until the
// domain switch is approved.
export default defineConfig({
  site: 'https://homegardencs.com',
  output: 'static',
  build: { inlineStylesheets: 'auto' },
});
