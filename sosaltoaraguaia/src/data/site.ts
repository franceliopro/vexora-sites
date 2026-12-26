// Central data for SOS Alto Araguaia premium preview.
// Real content sampled from the live WordPress (public REST API, 2026-12-26).
// Full import (332 posts / 22 pages / ~1,495 media) pending WP backup or
// Imunify whitelist. In the full migration this data lives in D1 + CMS panel.

export const portal = {
  name: 'SOS Alto Araguaia',
  domain: 'sosaltoaraguaia.com.br',
  tagline: 'Fiscalização cidadã de Alto Araguaia — MT',
  whatsappLabel: 'WhatsApp do portal',
  // Number read from the original portal's whatsApp.png artwork.
  whatsappDisplay: '(66) 99677-2204',
  whatsappUrl: 'https://wa.me/5566996772204?text=' + encodeURIComponent('Olá, estou vindo do site SOS Alto Araguaia'),
  archiveNote: 'Acervo 2014–2019 · 332 matérias · 11 editorias',
};

export interface Category { name: string; slug: string; count: number }
export const categories: Category[] = [
  { name: 'Matérias', slug: 'materias', count: 230 },
  { name: 'Denúncias', slug: 'denuncias', count: 14 },
  { name: 'Destaque', slug: 'destaque', count: 10 },
  { name: 'Situação', slug: 'situacao', count: 25 },
  { name: 'Vídeos', slug: 'videos', count: 19 },
  { name: 'Áudios', slug: 'audios', count: 6 },
  { name: 'Documentos Reveladores', slug: 'documentos-reveladores', count: 11 },
  { name: 'Câmara Municipal', slug: 'olho-vivo-na-camara', count: 2 },
  { name: 'Prefeitura Municipal', slug: 'olho-vivo-na-prefeitura', count: 2 },
  { name: 'Orientações da CGU', slug: 'orientacoes-da-cgu', count: 10 },
  { name: 'Opinião', slug: 'opiniao', count: 3 },
];

export interface Post {
  slug: string; title: string; date: string; category: string;
  excerpt: string; image?: string; youtube?: string; audio?: string;
  /** Optional replacement cover (16:9) for the hero slider — Francélio will
      supply a new 16:9 cover image; just set `cover: '/images/<file>'` on the
      post here (or in the CMS later) and the slider uses it instead of `image`. */
  cover?: string;
  /** Portal cover slide: artwork already carries the title — hide overlay text. */
  hideText?: boolean; href?: string;
  /** Cover hero slider flag — in the CMS panel this is the 'destaque na capa' toggle. */
  destaque?: boolean;
}

export const latest: Post[] = [
  { slug: 'acoes-conscientes-e-aqui-vem-pro-parque-disfarcado-de-nautico', title: 'VEM PRO PARQUE disfarçado de NÁUTICO', date: '2019-01-04', category: 'Matérias', destaque: true, image: '/images/post-parque.png', excerpt: 'Nos governos municipais passados, milhões e milhões de reais foram gastos no FESTIVAL NÁUTICO em nome da CULTURA aqui, e no País a fora não foi diferente. O Poder Público assistindo tudo como se tivesse tudo certo…' },
  { slug: 'votos-vai-mudar-sua-vida', title: 'NOSSOS VOTOS, vão mudar sua vida?', date: '2019-01-01', category: 'Matérias', destaque: true, image: '/images/post-votos.jpg', excerpt: 'Vamos pensar juntos: se nós ENTRARMOS O ANO vestido de BRANCO, AMARELO, VERMELHO ou PRETO vai mudar a nossa vida? Meu amigo e minha amiga, sinceramente não vai mudar…' },
  { slug: 'prefeitos-vereadores-e-empresa-zombam-da-populacao', title: 'Prefeitos e Empresa, ZOMBAM da população', date: '2018-11-17', category: 'Matérias', destaque: true, image: '/images/post-zombam.jpg', excerpt: 'Enquanto as obras deviam estar em pleno andamento, infelizmente ainda não passou de promessa e conversa afiada. Foram vários anúncios este ano informando o início das obras de recuperação da MT-100, entre Alto Araguaia e Alto Taquari…' },
  { slug: 'politicos-que-nao-fizeram-nada-por-mt', title: 'Políticos que NÃO FIZERAM NADA POR MT', date: '2018-06-15', category: 'Matérias', destaque: true, image: '/images/post-mt.jpeg', excerpt: 'Não fizeram nada por MATO GROSSO e tão pouco pelo PAÍS, e as migalhas que fizeram por nós MATOGROSSENSES, não foram mais que obrigação…' },
  { slug: 'gostariamos-de-escrever-uma-nova-historia', title: 'Gostaríamos de ESCREVER UMA NOVA HISTÓRIA', date: '2018-04-16', category: 'Matérias', destaque: true, image: '/images/post-historia.png', excerpt: 'Infelizmente, não será desta vez. Teremos que repetir os mesmos fatos do desastre da administração pública acontecidos nos últimos 04 mandatos da Prefeitura e Câmara Municipal de Alto Araguaia…' },
  { slug: 'feliz-ano-novo', title: 'Feliz Ano Novo !', date: '2018-01-03', category: 'Matérias', excerpt: '' },
];


export const destaques: Post[] = [
  { slug: 'pessoas-vivendo-na-feira', title: 'Pessoas vivendo na feira', date: '2014-04-22', category: 'Destaque', image: '/images/dest-feira.jpg', excerpt: 'Até quando a prefeitura vai permitir que pessoas continuem vivendo neste local? Além do prédio ter sido construído num lugar inadequado, fora dos padrões da vigilância sanitária, ele oferece alto risco à população…' },
  { slug: 'usina-mais-promessas', title: 'Usina, promessas e promessas', date: '2014-04-22', category: 'Destaque', image: '/images/dest-usina.jpg', excerpt: 'Por que nossos políticos não conseguiram? o que faltou? Um projeto que muitos políticos falaram, anunciaram, prometeram, encheram o povo de esperanças…' },
  { slug: 'corpo-de-bombeiros', title: 'Corpo de bombeiros', date: '2014-04-22', category: 'Destaque', image: '/images/dest-bombeiros.jpg', excerpt: 'Por que esse benefício ainda não chegou aqui? quanto tempo ainda vamos ter que esperar? Tão importante como a retirada do trânsito de dentro da nossa cidade, é a vinda do corpo de bombeiros para Alto Araguaia…' },
  { slug: 'deposito-de-carros-velhos', title: 'Depósitos de lixo no Centro', date: '2014-04-22', category: 'Destaque', image: '/images/dest-lixo.jpg', excerpt: 'Perigo no Centro da cidade, e o que é pior, ante os olhos das nossas autoridades. A má administração nestes últimos 03 mandatos é tão escandalosa…' },
  { slug: 'predio-publico-esteve-abandonado', title: 'Prédio esteve abandonado', date: '2014-04-22', category: 'Destaque', image: '/images/dest-predio.jpg', excerpt: 'Por que esperaram tanto tempo? qual a justificativa por manterem esse prédio por décadas abandonado?' },
  { slug: 'mais-dinheiro-publico-no-lixo', title: 'Mais dinheiro público no lixo', date: '2014-04-22', category: 'Destaque', image: '/images/dest-dinheiro.jpg', excerpt: 'Quando a prefeitura vai edificar obras de qualidade para população? porque os prefeitos não são responsabilizados pelas obras mal edificadas?' },
];

// Cover hero slider: the five matérias of the original WonderPlugin slide
// (Vem pro parque / Nossos votos / Prefeitos e Empresa / Políticos que não
// fizeram nada por MT / Gostaríamos de escrever uma nova história) plus one
// real Destaque matéria (Francélio, 2026-12-26: a 6th slide so the thumbs
// sit slightly smaller). In the full CMS, slides = posts flagged destaque.
// Francélio's new 16:9 portal cover (2026-12-26, aerial city + SOS grandão,
// "Desvendando a decadência da Administração Pública") opens the slider;
// replaceable any time via this entry / the CMS cover field later.
export const portalCover: Post = {
  slug: '', href: '/', title: 'SOS Alto Araguaia — Desvendando a decadência da Administração Pública',
  date: '2019-01-04', category: 'Capa', excerpt: '', image: '/images/cover-sos.jpg', hideText: true,
};
export const heroSlides: Post[] = [portalCover, ...latest.filter(p => p.destaque && p.image), destaques[0]];

export const denuncias: Post[] = [
  { slug: 'projeto-da-camara-que-deu-aumento-de-quase-100-do-assessor-juridico', title: 'Projeto da Câmara que deu quase 100% ao Assessor Jurídico', date: '2014-09-08', category: 'Denúncias', excerpt: 'SÓ NÃO TIVERAM ÊXITO NA FAÇANHA (CRIME), DEVIDO NOSSA DENÚNCIA E OUTRAS QUE CHEGARAM AO MINISTÉRIO PÚBLICO, DAÍ A IMPORTÂNCIA DE FAZERMOS DENÚNCIAS AOS ÓRGÃOS FISCALIZADORES.' },
  { slug: 'projeto-da-prefeitura-dispensando-funcionarios-do-periodo-probatorio', title: 'Projeto da prefeitura dispensando do Período Probatório', date: '2014-09-07', category: 'Denúncias', excerpt: '' },
  { slug: 'refente-a-problemas-no-hospital-municipal', title: 'Referente aos problemas do Hospital Municipal', date: '2014-08-02', category: 'Denúncias', excerpt: '' },
  { slug: 'pinturas-dos-meios-fios-nas-cores-azul-e-branco', title: 'Pinturas dos meios fios nas cores azul e branco', date: '2014-08-02', category: 'Denúncias', excerpt: '' },
];

export const videos: Post[] = [
  { slug: 'fim-da-farra-da-cultura', title: 'FIM da farra da *CULTURA*', date: '2018-05-09', category: 'Vídeos', youtube: '3se4Z8j7o6c', excerpt: '' },
  { slug: 'mt100-a-vergonha-dos-nossos-politicos', title: 'MT100 a vergonha dos nossos POLÍTICOS locais', date: '2018-04-26', category: 'Vídeos', youtube: 'VkhsADfQZ_Q', excerpt: '' },
  { slug: 'maia-desobedece-a-deus', title: 'Memórias de uma renúncia', date: '2016-02-24', category: 'Áudios', youtube: 'Fn1n6mVDxOs', excerpt: 'MAS POR QUE RENUNCIOU? QUAL SERIA O ALVO A SER ATINGIDO? Quem bate esquece, quem apanha jamais esquece…' },
];

export const audios: Post[] = [
  { slug: 'candidato-desobedece-a-deus', title: 'Candidato, DEUS e a obediência', date: '2016-03-28', category: 'Áudios', excerpt: 'Seu DEUS mandou renunciar, e a ordem “VEIO DE CIMA PARA BAIXO”, e a volta? a ordem veio de baixo para cima?', audio: 'https://sosaltoaraguaia.com.br/wp-content/uploads/2014/03/Maia-Neto-renuncia-candidatura_Igreja_CUT.mp3' },
  { slug: 'desvio-de-funcao-instalada-a-anos-aos-servidores-de-alto-araguaia', title: 'Desvio de função aqui, há anos.', date: '2014-04-07', category: 'Áudios', excerpt: 'O DESVIO DE FUNÇÃO ACONTECE AQUI HÁ ANOS E ANOS. Essa situação se arrasta por décadas, uma verdadeira baderna nos setores da administração pública…', audio: 'https://sosaltoaraguaia.com.br/wp-content/uploads/2014/04/Tudo-de-novo.mp3' },
  { slug: 'realidade-ou-abuso', title: 'Realidade ou abuso ?', date: '2014-04-07', category: 'Áudios', excerpt: 'A QUE PONTO CHEGAMOS, DE MOTORISTA A MAQUEIRO!!! Será que o motorista pode acumular essa função?', audio: 'https://sosaltoaraguaia.com.br/wp-content/uploads/2014/04/Recording-Apr-5-2014-11-12-46-AM_CUT_CUT.mp3' },
  { slug: 'sao-13-partidos-e-a-cidade-esta-assim', title: 'São 13 partidos, e olha a cidade', date: '2014-03-26', category: 'Áudios', excerpt: 'SÃO 13 PARTIDOS QUE FORMARAM A CHAPA DA COLIGAÇÃO DA CANDIDATURA DO ATUAL PREFEITO… E OLHA A SITUAÇÃO DA CIDADE!!!', audio: 'https://sosaltoaraguaia.com.br/wp-content/uploads/2014/03/Maia-Neto-renuncia-candidatura-2.mp3' },
];

export const gestoes = [
  {
    periodo: 'Gestão 2017/2020',
    subtitulo: 'Ações e manobras que preocupam',
    prefeitoImg: '/images/gestao2017-prefeito.png',
    imagens: ['/images/gestao2017-1.png', '/images/gestao2017-2.png'],
  },
  {
    periodo: 'Gestão 2013/2016',
    subtitulo: 'Marcada por incoerências e abusos',
    prefeitoImg: '/images/gestao2013-prefeito.png',
    imagens: ['/images/gestao2013-1.png', '/images/gestao2013-2.png'],
  },
];

// Institutional / anticorruption banners from the current cover — all kept.
export const banners = [
  { name: 'Ministério Público de Mato Grosso', img: '/images/banner-mpmt.jpg', href: 'https://www.mp.mt.gov.br' },
  { name: 'Conselho Nacional de Justiça', img: '/images/banner-cnj.jpg', href: 'https://www.cnj.jus.br' },
  { name: 'Ministério Público Federal', img: '/images/banner-mpf.jpg', href: 'https://www.mpf.mp.br' },
  { name: 'Transparência Brasil', img: '/images/banner-transparencia.jpg', href: 'https://www.transparenciabrasil.com.br' },
  { name: 'Amarribo Brasil', img: '/images/banner-amarribo.gif', href: 'https://www.amarribo.org.br' },
  { name: 'MCCE — Movimento de Combate à Corrupção Eleitoral', img: '/images/banner-mcce.gif', href: 'https://www.mcce.org.br' },
  { name: 'Avaaz', img: '/images/banner-avaaz.gif', href: 'https://www.avaaz.org' },
  { name: 'MNBD — Movimento Nacional Brasil sem Corrupção', img: '/images/banner-mnbd.jpg', href: 'https://www.mnbd.org' },
  { name: 'MNBD Rio de Janeiro', img: '/images/banner-mnbd-rj.gif', href: 'https://mnbdrj.ning.com' },
  { name: 'Instituto Brasil Verdade', img: '/images/banner-ibv.jpg', href: 'https://www.institutobrasilverdade.org.br' },
];

export function fmtDate(iso: string): string {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Smart search index (preview: sampled matérias; full version queries D1, all 332).
const allPosts = [...latest, ...destaques, ...denuncias, ...videos, ...audios];
export const searchIndex = [...new Map(allPosts.map(p => [p.slug, p])).values()].map(p => ({
  slug: p.slug,
  title: p.title,
  category: p.category,
  dateLabel: fmtDate(p.date),
  excerpt: p.excerpt,
  thumb: p.image ?? (p.youtube ? `https://i.ytimg.com/vi/${p.youtube}/hqdefault.jpg` : ''),
}));

// Original cover "menu-meio" information links — nothing from the cover removed.
// Preview links point to the original pages; in the full migration they become
// internal pages with the same slugs.
export const infoLinks = [
  { label: 'Brasileiro reclama do quê?', href: 'https://sosaltoaraguaia.com.br/brasileiro-reclama-do-que/' },
  { label: 'Dados Comparativos', href: 'https://sosaltoaraguaia.com.br/dados-comparativos/' },
  { label: 'Data Folha', href: 'https://sosaltoaraguaia.com.br/data-folha/' },
  { label: 'Mapa de Alto Araguaia', href: 'https://sosaltoaraguaia.com.br/mapa-de-alto-araguaia/' },
  { label: 'Salários e Benefícios: Moral ou Imoral?', href: 'https://sosaltoaraguaia.com.br/salarios-beneficios-moral-imoral-ou-abuso/' },
  { label: 'Onde foi investido o dinheiro?', href: 'https://sosaltoaraguaia.com.br/onde-foi-investido-o-dinheiro' },
  { label: 'Você sabia?', href: 'https://sosaltoaraguaia.com.br/voce-sabia/' },
  { label: 'Solução', href: 'https://sosaltoaraguaia.com.br/solucao' },
  { label: 'Documentos Reveladores', href: '/cat/documentos-reveladores/' },
  { label: 'Orientações da CGU', href: '/cat/orientacoes-da-cgu/' },
];
