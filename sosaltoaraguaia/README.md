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
- Cover hero slider (owner likes the original slide — kept, redesigned premium):
  `HeroSlider.astro` with the same five matérias as the original WonderPlugin
  slide (VEM PRO PARQUE disfarçado de NÁUTICO; NOSSOS VOTOS, vão mudar sua
  vida?; Prefeitos e Empresa, ZOMBAM da população; Políticos que NÃO FIZERAM
  NADA POR MT; Gostaríamos de ESCREVER UMA NOVA HISTÓRIA), original images,
  arrows/dots/progress, auto-advance pausing on hover/focus/touch, swipe,
  keyboard, reduced-motion respected. Slides come from the `destaque` flag in
  `src/data/site.ts` — in the CMS panel that flag controls the cover slider.
- Cover details (Francélio reviewing, 2026-12-26): slider taller, photo shown
  complete (contain over blurred fill, never stretched/cropped), headline in
  its own panel below the photo. Gestão 2017/2020 + 2013/2016 blocks show ALL
  photos complete: prefeito portrait first, then vereadores composite strips
  full-width (click opens full image) — none cropped. Campaign banners all
  complete/contain: "Não reeleja ninguém"; Alto Araguaia Imóveis banner
  (vender/alugar/doar/arrendar/emprestar) → altoaraguaiaimoveis.com.br;
  "A Última Pedra" composite (bannersFundo + youtube.gif + viciotemcura.png,
  original Revolution Slider layers/positions) → http://www.viciotemcura.com
  (verified in original home content; not "vistotemcura"); near footer
  "Não erreis: Deus não se deixa escarnecer…" (Gálatas 6:7) full width.
- Header clean/light (Francélio): top info bar removed entirely (archive info
  lives in footer), no black bars — white masthead + white sticky menu, black
  only as accent. Summarized menu with submenus: Capa, Matérias, Denúncias,
  Destaque, Documentos Reveladores, Situação, Opinião, Mídia (Vídeos, Áudios),
  Poder Público (Prefeitura Municipal, Câmara Municipal, Orientações da CGU);
  counts in submenus, hover/click desktop, tap accordion mobile.
- Smart live search in header: typing lists matching matérias (thumb, title,
  editoria, date), accent-insensitive, keyboard navigable. Preview searches
  sampled dataset; full version queries D1 across all 332.
- WhatsApp clean: icon + number (66) 99677-2204 (read from original
  whatsApp.png), header/footer/floating button →
  wa.me/5566996772204?text=Olá, estou vindo do site SOS Alto Araguaia.
- Denúncias/Áudios section rebalanced (áudios 2-col grid + denúncia callout)
  so no blank void remains.
- Cover audit (nothing removed): logo, slogan, WhatsApp (66) 99677-2204,
  hero slider (5 original matérias), Destaque, Gestão 2017/2020 + 2013/2016
  (prefeito + vereadores photos complete), Matérias, Denúncias, Áudios,
  Vídeos, information links (Brasileiro reclama do quê?, Dados Comparativos,
  Data Folha, Mapa de Alto Araguaia, Salários e Benefícios: Moral ou Imoral?,
  Onde foi investido o dinheiro?, Você sabia?, Solução, Documentos
  Reveladores, Orientações da CGU — exact texts/links from original home
  "menu-meio"), campaigns (Não reeleja ninguém, Alto Araguaia Imóveis,
  A Última Pedra/viciotemcura.com), institutional banners (MP-MT, CNJ, MPF,
  Transparência Brasil, Amarribo, MCCE, Avaaz, MNBD, MNBD-RJ, Instituto
  Brasil Verdade), Não erreis (Gálatas 6:7) near footer, editorias menu
  (summarized with submenus, all 11 reachable), search.

- Hero trimmed (Francélio, 2026-12-26): photo box cropped ~48px at the bottom
  (image keeps full 16/9 height, no distortion) so hero + thumbnail strip fit
  the first fold; title + small summary horizontal across the bottom with
  ~26px side breathing room. The 3 duplicate cards below the slider were
  removed; a 6th slide (real Destaque "Pessoas vivendo na feira") was added so
  thumbs sit slightly smaller. Francélio supplied a new 16:9 cover image himself (aerial city, SOS
  grandão, "Desvendando a decadência da Administração Pública") — it is the
  new cover of the slide matéria "Gostaríamos de ESCREVER UMA NOVA HISTÓRIA"
  via its `cover` field in `src/data/site.ts`; replaceable there / CMS later.
  Slider expanded to 7 cover matérias (+ Destaque "Pessoas vivendo na
  feira" and "Usina, promessas e promessas"); slide text is title + summary
  only, no category/date kicker.
  Hero sized in dvh with clamps so image+title+thumbs fit the first fold
  on smaller/larger screens.
- Gestões composition (b): prefeito left at height matching the two stacked
  vereadores strips, no empty void, all complete/uncropped. Clicking any
  prefeito/vereadores photo opens a lightbox (`GestaoLightbox.astro`) with
  slide navigation through that gestão's images — arrows, keyboard
  (←/→/Esc), swipe, counter, close; full uncropped image.

## Portal definitivo (2026-12-31)
Astro SSR dinâmico + D1 + painel CMS próprio em `/admin/` (matérias com
título, slug, resenha, rich text com YouTube auto-embed e thumbnail como
capa automática, foto de capa, categoria, destaque sim/não no hero
independente da categoria + ordem, status/agendamento, autor, fonte, tags,
SEO, legenda/crédito, relacionadas; editorias; páginas; File Manager de
mídias; usuários/papéis/permissões por módulo com super admin geral, senha
inicial + troca forçada e resumo copiável). Deploy no Pages
`sos-alto-araguaia` da conta do dono, binding D1 `DB`. R2 ainda não ativado
na conta: uploads ≤1,8 MB caem no fallback D1; ativar R2 + binding `MEDIA`
liga o storage definitivo sem reescrever. Importação completa: ver
`docs/IMPORTACAO-WORDPRESS.md`. Domínio/DNS só após validação.
