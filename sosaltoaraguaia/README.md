# SOS Alto Araguaia — premium portal preview

Astro static preview of the new SOS Alto Araguaia news portal layout, with real
sampled content from the live WordPress (332 posts, 22 pages, ~1,495 media,
11 editorias, 2014–2019). Cover content preserved: official logo/slogan,
WhatsApp, destaques, Gestão 2017/2020 + 2013/2016 blocks, anticorruption
banners/links (MP-MT, CNJ, MPF, Transparência Brasil, Amarribo, MCCE, Avaaz,
MNBD, Instituto Brasil Verdade), Alto Araguaia Imóveis banner, editorias menu,
áudios (MP3) e vídeos (YouTube).

- Temporary preview on Francelio Pro Cloudflare account (Pages project
  `sos-alto-araguaia-preview`). Final portal moves to the portal's own
  Cloudflare account: Astro SSR + D1 + R2 + CMS panel (title, summary, cover,
  category, rich text), full import pending WP backup/export or Imunify
  whitelist. Domain/DNS/WordPress untouched until approval.
- Assets in `assets-src/*.b64` (GitHub connector is text-only), decoded by
  `scripts/decode-assets.mjs` before build. Images are the portal's own,
  fetched from its uploads (Photon CDN where Imunify challenged direct fetch).
- Modular: components per section, central data in `src/data/site.ts`.
