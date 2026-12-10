# Alto Araguaia Imóveis — site dinâmico Cloudflare

Site dinâmico em **Astro SSR + Cloudflare Workers + D1**, com painel tipo
WordPress em `/admin/`, imagens preferencialmente no **R2** e fallback
temporário no D1 (até 1,8 MB) enquanto o R2 não estiver habilitado na conta.

## O que existe

- Busca pública server-side com filtros combináveis: texto/código, pretensão,
  categoria, tipo, cidade/bairro/condomínio/região, preço, quartos, banheiros,
  vagas, área e campos personalizados marcados como filtro.
- Detalhe do imóvel, galeria, contato/WhatsApp e leads gravados no D1.
- Painel: imóveis (CRUD, status, destaque, fotos/capa/ordem/alt), campos
  personalizados, cadastros, mensagens, usuários/permissões, aparência e backup.
- Construtor de campos: texto, texto longo, número, moeda, sim/não, seleção
  única/múltipla, data, imagem e galeria; obrigatório, ajuda, placeholder,
  opções, ordem, ativar/desativar, exclusão segura/restauração, exibir no
  card/detalhe e usar como filtro, com prévia do formulário.
- Cadastros editáveis (não listas fixas): departamentos/setores, equipes de
  atendimento, categorias, finalidades/pretensões, tipos, cidades/bairros.
- Editor visual sem código: logo, cores, fontes, cabeçalho/rodapé, banner,
  textos/seções da home (ordem/visibilidade), contatos e CRECI, com prévia.
- Backup JSON sem segredos/hashes em `/api/admin/backup/` (opção `?media=1`
  inclui imagens guardadas no D1 em base64; imagens no R2 vão como metadados/chaves).

## Permissões

- **Super administrador** (Francélio): acesso total; concede módulos e escopos.
  O primeiro usuário criado em `/admin/setup/` vira super administrador e define
  a própria senha com o código de instalação (`ADMIN_SETUP_TOKEN`, secret).
- **Administrador**: gerencia todos os imóveis/imagens e módulos operacionais.
- **Usuário comum**: cadastra/edita/publica/exclui somente os próprios imóveis
  e imagens. Só gerencia imóvel de outro usuário com permissão explícita
  `properties:manage` **e** dentro dos escopos atribuídos
  (departamento/cidade/categoria/equipe/finalidade).
- Campos personalizados, cadastros, leads, aparência, usuários e backup são
  módulos concedidos pelo super administrador; o backend valida em todas as APIs.
- Senha temporária criada pelo admin força troca no primeiro login. Link único
  de definição de senha (24h, token guardado só como hash) pode ser gerado em
  Usuários e permissões. Nenhuma senha/hash antigo do PHP/MySQL é reutilizado.

## Dados migrados e conferência

- 8 imóveis `AA-1024`–`AA-1031` migrados do site/repo e conferidos contra o
  dump MySQL recebido: são os mesmos registros de exemplo, marcados
  `sample=true` / “dados em conferência”. Não são ofertas validadas.
- Divergências do dump **não** importadas: AA-1029 com aluguel igual ao preço
  de venda no dump (mantido o valor do repo), descrição de teste do AA-1031 e
  69 imagens externas repetidas do Unsplash (mantidas as imagens locais).
- Dump/ZIP antigos não são commitados; usuários, hashes, tokens, integrações,
  leads/newsletter e dados pessoais do dump não foram migrados.
- CRECI vazio permanece oculto. Telefone/WhatsApp rural atual parece provisório
  e precisa de conferência. E-mail oficial não confirmado.

## Desenvolvimento e validação

```bash
pnpm install
pnpm test
pnpm check
pnpm build
pnpm db:migrate:local
pnpm exec wrangler dev --local
```

Para testar o setup local, crie `.dev.vars` (não commitado) com
`ADMIN_SETUP_TOKEN=<valor longo aleatório>` e abra `/admin/setup/`.

## Provisionamento Cloudflare

Estado conhecido em 2026-12-09: zona ativa; sem Worker/D1/KV do Alto Araguaia;
R2 bloqueado com 403 código `10042` (habilitar no Dashboard); DNS só A proxied
apex/www, sem registros de e-mail; escrita via conector não testada.

```bash
pnpm exec wrangler d1 create alto-araguaia-imoveis
# coloque o database_id retornado em wrangler.toml
pnpm db:migrate:remote
pnpm exec wrangler secret put ADMIN_SETUP_TOKEN
pnpm deploy
# depois de validar workers.dev: descomente as rotas custom_domain em wrangler.toml
# R2 (após habilitar no Dashboard):
pnpm exec wrangler r2 bucket create alto-araguaia-imoveis-media
# descomente o bloco [[r2_buckets]] MEDIA em wrangler.toml e faça novo deploy
```

Não anexe o domínio antes de D1, migrations/seed, primeiro super administrador
e páginas públicas validados na URL do Worker. Código-fonte versionado no
GitHub (`franceliopro/vexora-sites`, pasta `altoaraguaiaimoveis`) é a cópia
baixável do sistema; segredos ficam só nos secrets da Cloudflare.
