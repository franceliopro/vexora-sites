import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

// Definitive portal: Astro SSR on Cloudflare Pages (owner account),
// D1 binding DB, optional R2 binding MEDIA (enable R2 in dashboard first).
export default defineConfig({
  site: 'https://sosaltoaraguaia.com.br',
  output: 'server',
  adapter: cloudflare({ imageService: 'passthrough', prerenderEnvironment: 'node' }),
  session: false,
  // 'ignore': legacy /wp-content/uploads/.../*.jpg URLs have no trailing
  // slash and must match the R2 route; site links keep their slashes.
  trailingSlash: 'ignore',
});
