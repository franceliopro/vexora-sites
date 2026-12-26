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
- Fully navigable preview: cover → editoria (`/cat/<slug>/`) → matéria (`/<slug>/`, same URLs as WordPress).
- CMS requirement (Francélio, 2026-12-26): pasting a YouTube URL into the rich-text editor auto-transforms into a responsive 16:9 embedded player in the published matéria — no plugin/manual embed code, like WordPress did. Same spirit for MP3 audio player. Shown working in the Vídeos matéria samples in this preview.
- CMS requirement (Francélio, 2026-12-26): matéria with a YouTube video and no cover photo automatically uses the video thumbnail (`i.ytimg.com/vi/<id>/hqdefault.jpg`) as cover in listings — like his old WP plugin. Shown in Vídeos cards.
- CMS requirement: rich-text editor inserts images/videos inside the body at the chosen position with alignment left / right / center (text wraps floated images), with caption. Demonstrated in the sample matéria.
