# Importação completa do WordPress (etapa seguinte)

Entrada que Francélio entregará: **banco de dados do WordPress** (SQL) +
pasta **`wp-content/uploads`**. Nada disso passa pelo computador dele como
backup pesado de ida e volta além da entrega desses dois itens.

## Roteiro do importador (`scripts/import-wordpress.mjs`, a executar com os arquivos)
1. Ler tabelas `wp_posts` (post/page, publish/draft), `wp_postmeta`
   (`_thumbnail_id`), `wp_terms/wp_term_taxonomy/wp_term_relationships`
   (11 editorias), `wp_users` (autor), `wp_options` (nome/WhatsApp).
2. Preservar **slug** (`/<slug>/`, `/cat/<slug>/`), data original, categoria,
   título, resenha (`post_excerpt`), corpo (`post_content`), capa
   (thumbnail), destaque do slider (5 originais + ordem), status.
3. Sanitizar corpo: remover scripts/iframes externos não-YouTube,
   shortcodes Visual Composer, estilos inline perigosos; normalizar
   YouTube para embed responsivo e MP3 para player; reescrever URLs
   `wp-content/uploads/AAAA/MM/...` para a URL nova da mídia.
4. Mídia: subir só o arquivo original (não os tamanhos gerados) para R2
   `uploads/AAAA/MM/<arquivo>` quando o R2 estiver ativado; registrar em
   `media` (tipo imagem/áudio MP3/PDF, alt, legenda, crédito, tamanho).
   Sem R2, importação completa de mídia fica bloqueada pelo limite do
   fallback D1 — ativar R2 antes desta etapa.
5. Relatório de conferência: contagens origem x destino
   (332 posts, 22 páginas, ~1.495 mídias), post com data ano 0201 para
   confirmar, posts sem capa (thumbnail do YouTube vira capa), embeds
   externos removidos listados para revisão.
6. Idempotente: `legacy_wp_id` + slug único; rodar de novo não duplica.
7. Só depois de validar contagens e amostrar matérias: apontar domínio
   para o Pages do dono, manter WordPress no ar até validar, então
   cancelar o servidor pago. DNS/domínio não são tocados antes disso.
