import { site } from "../data/site.config.ts";

export type EditorBlockType =
  | "categories" | "featured" | "rural" | "benefits" | "features"
  | "testimonials" | "announce" | "cta" | "banner" | "text" | "image"
  | "button" | "contact";

export interface EditorBlock {
  id: string;
  type: EditorBlockType;
  visible: boolean;
  eyebrow: string;
  title: string;
  description: string;
  text: string;
  imageUrl: string;
  imageAlt: string;
  buttonLabel: string;
  buttonHref: string;
  align: "left" | "center";
  tone: "plain" | "soft" | "yellow" | "navy";
  limit: number;
}

export interface AppearanceChannel {
  label: string; phone: string; whatsapp: string; email: string;
  address: string; hours: string; creci: string; description: string; visible: boolean;
}

export interface AppearanceSettings {
  logoUrl: string; faviconUrl: string; ogImageUrl: string; siteName: string;
  primaryColor: string; secondaryColor: string; accentColor: string; textColor: string;
  backgroundColor: string; surfaceColor: string; mutedColor: string;
  headerBackground: string; headerTextColor: string; footerBackground: string; footerTextColor: string;
  fontFamily: string; displayFont: string; baseFontSize: number; headingScale: number;
  containerWidth: number; sectionSpacing: number; buttonRadius: number; cardRadius: number; logoHeight: number;
  headerSticky: boolean; showHeaderCta: boolean; headerCtaLabel: string; headerCtaHref: string;
  menuItems: { label: string; href: string; visible: boolean }[];
  socialLinks: { label: string; href: string; visible: boolean }[];
  footerText: string; footerLinksTitle: string; footerContactTitle: string; footerCopyright: string;
  footerLinks: { label: string; href: string; visible: boolean }[];
  showFooterChannels: boolean; showFooterSocial: boolean;
  bannerTitle: string; bannerText: string; bannerImageUrl: string; bannerHref: string;
  heroEyebrow: string; heroTitle: string; heroDescription: string; heroImageUrl: string;
  heroOverlay: number; heroAlign: "left" | "center"; heroButtonLabel: string; heroButtonHref: string;
  showHeroButton: boolean; showHeroSearch: boolean;
  homeSectionsOrder: string;
  showCategories: boolean; showFeatured: boolean; showRuralBanner: boolean;
  showBenefits: boolean; showTestimonials: boolean; showAnnounce: boolean;
  phone: string; whatsapp: string; whatsappMessage: string; whatsappLabel: string; showWhatsappFab: boolean;
  email: string; address: string; hours: string; creci: string;
  channels: { urban: AppearanceChannel; rural: AppearanceChannel };
  categories: { title: string; description: string; href: string; icon: string; visible: boolean }[];
  features: { icon: string; title: string; description: string; visible: boolean }[];
  testimonials: { quote: string; author: string; visible: boolean }[];
  blocks: EditorBlock[];
  pages: {
    aboutEyebrow: string; aboutTitle: string; aboutDescription: string; aboutBody: string;
    aboutFeaturesEyebrow: string; aboutFeaturesTitle: string;
    contactEyebrow: string; contactTitle: string; contactDescription: string; contactChannelsTitle: string;
    announceEyebrow: string; announceTitle: string; announceDescription: string;
    announceHowTitle: string; announceHowText: string; announceCtaTitle: string; announceCtaText: string;
    propertiesEyebrow: string; propertiesTitle: string; propertiesDescription: string;
    urbanEyebrow: string; urbanTitle: string; urbanDescription: string;
    ruralEyebrow: string; ruralTitle: string; ruralDescription: string;
    privacyTitle: string; privacyDescription: string; privacyBody: string;
    termsTitle: string; termsDescription: string; termsBody: string;
  };
  seo: {
    homeTitle: string; homeDescription: string;
    aboutTitle: string; aboutDescription: string;
    contactTitle: string; contactDescription: string;
    announceTitle: string; announceDescription: string;
    propertiesTitle: string; propertiesDescription: string;
  };
}

const block = (partial: Partial<EditorBlock> & Pick<EditorBlock, "id" | "type" | "title">): EditorBlock => ({
  visible: true, eyebrow: "", description: "", text: "", imageUrl: "", imageAlt: "",
  buttonLabel: "", buttonHref: "", align: "left", tone: "plain", limit: 8, ...partial,
});

export const defaultBlocks: EditorBlock[] = [
  block({ id: "categorias", type: "categories", eyebrow: "O que você procura?", title: "Encontre o espaço ideal para o seu próximo capítulo", description: "Casas, apartamentos, imóveis comerciais e propriedades no campo." }),
  block({ id: "destaques", type: "featured", eyebrow: "Imóveis em destaque", title: "Oportunidades em Alto Araguaia e região", description: "Compare metragem, quartos, vagas e localização antes de conversar.", buttonLabel: "Ver todos os imóveis", buttonHref: "/imoveis/", tone: "soft", limit: 8 }),
  block({ id: "rural", type: "rural", eyebrow: "Imóveis rurais é com a gente!", title: "Imóveis rurais é com a gente!", description: "Temos ótimas opções de fazendas, sítios e chácaras para você investir no seu futuro.", buttonLabel: "Falar com especialista", tone: "navy" }),
  block({ id: "beneficios", type: "benefits", eyebrow: "Conhecimento local. Atendimento de verdade.", title: "Mais segurança e clareza em cada etapa da sua jornada.", tone: "soft" }),
  block({ id: "diferenciais", type: "features", eyebrow: "Por que escolher a gente", title: "Conhecimento local. Atendimento de verdade.", description: "Cada etapa é acompanhada por quem conhece a região e entende o seu momento.", buttonLabel: "Conheça nossa história", buttonHref: "/sobre/" }),
  block({ id: "depoimentos", type: "testimonials", eyebrow: "Quem confiou na gente", title: "Histórias que começaram aqui", tone: "soft" }),
  block({ id: "anuncie", type: "announce", eyebrow: "Anuncie seu imóvel", title: "Tem um imóvel para vender ou alugar?", description: "Envie os dados para nossa equipe. Seu anúncio passa por análise antes de ser publicado.", buttonLabel: "Quero anunciar meu imóvel", buttonHref: "/anuncie-seu-imovel/", tone: "yellow" }),
  block({ id: "cta-final", type: "cta", eyebrow: "Fale com a gente", title: "Encontrou algo que gostou?", description: "Fale com a equipe e tire suas dúvidas sobre o imóvel e a região.", buttonLabel: "Ir para contato", buttonHref: "/contato/", tone: "navy" }),
];

const channelDefault = (index: number): AppearanceChannel => ({
  label: site.channels[index]?.label || "", phone: site.channels[index]?.phone || "",
  whatsapp: site.channels[index]?.whatsapp || "", email: "", address: site.address,
  hours: site.hours, creci: site.creci, description: site.channels[index]?.description || "", visible: true,
});

export const defaultAppearance: AppearanceSettings = {
  logoUrl: site.logo, faviconUrl: "/favicon.svg?v=20261211", ogImageUrl: "/og-default.svg", siteName: site.name,
  primaryColor: "#082d54", secondaryColor: "#164f93", accentColor: "#fefd04", textColor: "#183b5e",
  backgroundColor: "#ffffff", surfaceColor: "#f5f9fd", mutedColor: "#6b8299",
  headerBackground: "#fefd04", headerTextColor: "#082d54", footerBackground: "#051e39", footerTextColor: "#d5e4f3",
  fontFamily: "DM Sans", displayFont: "Manrope", baseFontSize: 16, headingScale: 100,
  containerWidth: 1180, sectionSpacing: 76, buttonRadius: 11, cardRadius: 18, logoHeight: 34,
  headerSticky: true, showHeaderCta: true, headerCtaLabel: "Anuncie seu imóvel", headerCtaHref: "/anuncie-seu-imovel/",
  menuItems: site.navigation.map((item) => ({ ...item, visible: true })),
  socialLinks: [],
  footerText: "Seu próximo capítulo começa aqui. Compra, locação e imóveis rurais com atendimento próximo.",
  footerLinksTitle: "Encontre seu imóvel", footerContactTitle: "Fale com a gente",
  footerCopyright: "Todos os direitos reservados.",
  footerLinks: [
    { label: "Comprar imóvel", href: "/?purpose=comprar#imoveis", visible: true },
    { label: "Alugar imóvel", href: "/?purpose=alugar#imoveis", visible: true },
    { label: "Imóveis rurais", href: "/imoveis-rurais/", visible: true },
    { label: "Anuncie seu imóvel", href: "/anuncie-seu-imovel/", visible: true },
  ],
  showFooterChannels: true, showFooterSocial: true,
  bannerTitle: "", bannerText: "", bannerImageUrl: "", bannerHref: "",
  heroEyebrow: site.hero.eyebrow, heroTitle: site.hero.title, heroDescription: site.hero.description,
  heroImageUrl: "/images/hero-house.webp", heroOverlay: 84, heroAlign: "left",
  heroButtonLabel: "Ver imóveis", heroButtonHref: "/imoveis/", showHeroButton: false, showHeroSearch: true,
  homeSectionsOrder: "categorias,destaques,rural,beneficios,depoimentos,anuncie",
  showCategories: true, showFeatured: true, showRuralBanner: true,
  showBenefits: true, showTestimonials: true, showAnnounce: true,
  phone: site.phone, whatsapp: site.whatsapp, whatsappMessage: site.whatsappMessage,
  whatsappLabel: "Falar no WhatsApp", showWhatsappFab: true,
  email: site.email, address: site.address, hours: site.hours, creci: site.creci,
  channels: { urban: channelDefault(0), rural: channelDefault(1) },
  categories: site.categories.map((item) => ({ ...item, visible: true })),
  features: site.features.map((item) => ({ ...item, visible: true })),
  testimonials: site.testimonials.map((item) => ({ ...item, visible: true })),
  blocks: defaultBlocks,
  pages: {
    aboutEyebrow: "Sobre nós", aboutTitle: "Uma história construída com você",
    aboutDescription: "Mais de 15 anos de atuação em Alto Araguaia e região.",
    aboutBody: "## Nossa história\n\nA Alto Araguaia Imóveis nasceu do olhar atento de Joelcio Vilela para as pessoas e para o desenvolvimento de Alto Araguaia. Em mais de 15 anos de atuação, construímos uma trajetória marcada por presença local, conhecimento do mercado e relações que continuam depois da assinatura.\n\nComeçamos com o propósito de tornar cada compra, venda e locação mais segura e humana. Hoje, nossa equipe acompanha famílias, produtores, empreendedores e investidores em decisões importantes, sempre com transparência, cuidado e uma leitura real das oportunidades da região.\n\n## O jeito Alto Araguaia de atender\n\n- **Conhecimento local:** vivemos a região e entendemos suas cidades, bairros e oportunidades.\n- **Atendimento humano:** você fala com pessoas que acompanham cada etapa com clareza.\n- **Confiança em cada detalhe:** informações organizadas, orientação segura e compromisso com o cliente.",
    aboutFeaturesEyebrow: "Nosso jeito de trabalhar", aboutFeaturesTitle: "Presença local em cada decisão",
    contactEyebrow: "Contato", contactTitle: "Vamos conversar?",
    contactDescription: "Conte o que você precisa. Retornamos pelo canal informado.",
    contactChannelsTitle: "Canais de atendimento",
    announceEyebrow: "Anuncie seu imóvel", announceTitle: "Conte os detalhes para nossa equipe avaliar",
    announceDescription: "O anúncio será publicado após validação.", announceHowTitle: "Como funciona",
    announceHowText: "- Você informa o tipo, a cidade e os detalhes do imóvel.\n- A equipe analisa as informações e entra em contato.\n- Após validação, o anúncio segue para publicação.\n\nPrefere falar primeiro? Use um dos canais oficiais na página de contato.",
    announceCtaTitle: "Seu imóvel merece ser apresentado com clareza",
    announceCtaText: "Fotos, ficha técnica e informações verificadas ajudam a atrair o comprador certo.",
    propertiesEyebrow: "Portfólio completo", propertiesTitle: "Imóveis em Alto Araguaia e região",
    propertiesDescription: "Use os filtros para encontrar imóveis urbanos e rurais disponíveis.",
    urbanEyebrow: "Imóveis urbanos", urbanTitle: "Casas, apartamentos e imóveis comerciais",
    urbanDescription: "Oportunidades na cidade e nos municípios vizinhos, com filtros por localização, tipo e valor.",
    ruralEyebrow: "Imóveis rurais", ruralTitle: "Fazendas, chácaras e áreas para investir",
    ruralDescription: "Equipe que conhece o campo, a documentação e as oportunidades da região.",
    privacyTitle: "Política de Privacidade",
    privacyDescription: "Como a Alto Araguaia Imóveis coleta, usa e protege dados pessoais.",
    privacyBody: "Esta política explica como a Alto Araguaia Imóveis coleta, usa e protege os dados pessoais de quem visita este site ou entra em contato conosco, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).\n\n## 1. Quais dados coletamos\n\nColetamos apenas os dados que você informa voluntariamente nos formulários do site: nome, telefone/WhatsApp, e-mail, cidade, tipo de imóvel e a mensagem enviada. Também registramos informações técnicas básicas de acesso, como data, hora e endereço IP, para segurança e prevenção de abusos.\n\n## 2. Para que usamos seus dados\n\n- Responder ao seu contato e apresentar imóveis compatíveis com o que você procura;\n- Agendar visitas e dar andamento a propostas;\n- Analisar imóveis enviados para anúncio;\n- Cumprir obrigações legais e regulatórias.\n\n## 3. Compartilhamento\n\nSeus dados não são vendidos. Podem ser compartilhados apenas com a equipe da Alto Araguaia Imóveis, com prestadores de serviços estritamente necessários ao atendimento e com autoridades quando houver obrigação legal.\n\n## 4. Cookies\n\nUtilizamos cookies essenciais para o funcionamento do site. Ferramentas de medição e de publicidade, quando ativadas, respeitam as preferências registradas por você no navegador.\n\n## 5. Seus direitos\n\nVocê pode solicitar a confirmação, correção, portabilidade ou exclusão dos seus dados pelos canais oficiais de contato.\n\n## 6. Segurança e retenção\n\nAdotamos medidas técnicas e administrativas para proteger seus dados. As informações são mantidas pelo tempo necessário ao atendimento e ao cumprimento de obrigações legais, e depois são eliminadas ou anonimizadas.\n\n## 7. Contato\n\nAlto Araguaia Imóveis\nAlto Araguaia - MT\n\n**Última atualização: 04/11/2026.**",
    termsTitle: "Termos de Uso", termsDescription: "Condições de uso do site da Alto Araguaia Imóveis.",
    termsBody: "Ao navegar e utilizar este site, você concorda com os termos abaixo. Se não concordar, recomendamos interromper o uso.\n\n## 1. Informações sobre os imóveis\n\nAs informações, imagens e valores apresentados são fornecidos pelos proprietários e pela equipe da Alto Araguaia Imóveis. Podem ocorrer alterações sem aviso prévio, e os imóveis estão sujeitos à disponibilidade e à confirmação no momento da visita.\n\n## 2. Uso do site\n\nÉ proibido utilizar este site para fins ilícitos, enviar conteúdo falso, ofensivo ou de terceiros sem autorização, ou tentar acessar áreas restritas de forma indevida.\n\n## 3. Contato e propostas\n\nO envio de formulário não garante reserva do imóvel. Negociações, propostas e contratos dependem de análise e formalização pela equipe responsável.\n\n## 4. Propriedade intelectual\n\nTextos, marcas, layout e imagens deste site pertencem à Alto Araguaia Imóveis ou a seus parceiros e não podem ser reproduzidos sem autorização.\n\n## 5. Links externos\n\nO site pode conter links para páginas de terceiros. Não nos responsabilizamos pelo conteúdo ou pelas práticas de privacidade desses sites.\n\n## 6. Foro e legislação\n\nEstes termos são regidos pela legislação brasileira. Eventuais controvérsias serão resolvidas no foro da comarca de Alto Araguaia, Mato Grosso, salvo disposição legal em contrário.\n\n**Última atualização: 04/11/2026.**",
  },
  seo: {
    homeTitle: site.title, homeDescription: site.description,
    aboutTitle: `Uma história construída com você | ${site.name}`, aboutDescription: "Mais de 15 anos de atuação em Alto Araguaia e região.",
    contactTitle: `Contato | ${site.name}`, contactDescription: `Fale com ${site.name} em Alto Araguaia e região.`,
    announceTitle: `Anuncie seu imóvel | ${site.name}`, announceDescription: "Envie os detalhes do seu imóvel para análise da equipe da Alto Araguaia Imóveis.",
    propertiesTitle: `Imóveis | ${site.name}`, propertiesDescription: "Casas, apartamentos, imóveis comerciais e rurais em Alto Araguaia e região.",
  },
};

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const cleanText = (value: unknown, fallback = "", max = 500) =>
  String(value ?? fallback).replace(/<[^>]*>/g, "").trim().slice(0, max);
const color = (value: unknown, fallback: string) =>
  /^#[0-9a-f]{6}$/i.test(String(value || "")) ? String(value).toLowerCase() : fallback;
const safeUrl = (value: unknown, fallback = "") => {
  const raw = String(value || "").trim().slice(0, 1000);
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  if (/^https:\/\//i.test(raw)) return raw;
  return fallback;
};
const safeLink = (value: unknown, fallback = "") => {
  const raw = String(value || "").trim().slice(0, 1000);
  if (raw.startsWith("#")) return raw.slice(0, 200);
  if (/^(mailto:|tel:)/i.test(raw)) return raw;
  return safeUrl(raw, fallback);
};
const clamp = (value: unknown, fallback: number, min: number, max: number) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, Math.round(number))) : fallback;
};
const bool = (value: unknown, fallback: boolean) => typeof value === "boolean" ? value : fallback;
const email = (value: unknown, fallback = "") => {
  const raw = cleanText(value, fallback, 160).toLowerCase();
  return !raw || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) ? raw : fallback;
};
const digits = (value: unknown, fallback = "") => String(value ?? fallback).replace(/\D/g, "").slice(0, 15);
const font = (value: unknown, fallback: string) =>
  cleanText(value, fallback, 80).replace(/[^a-zA-Z0-9 ,-]/g, "") || fallback;

function sanitizeLinks(value: unknown, fallback: AppearanceSettings["menuItems"], max = 12) {
  if (!Array.isArray(value)) return fallback;
  return value.slice(0, max).map((item) => {
    const row = asRecord(item);
    return { label: cleanText(row.label, "", 80), href: safeLink(row.href, "/"), visible: bool(row.visible, true) };
  }).filter((item) => item.label && item.href);
}
function sanitizeChannel(value: unknown, fallback: AppearanceChannel): AppearanceChannel {
  const row = asRecord(value);
  return {
    label: cleanText(row.label, fallback.label, 80), phone: cleanText(row.phone, fallback.phone, 40),
    whatsapp: digits(row.whatsapp, fallback.whatsapp), email: email(row.email, fallback.email),
    address: cleanText(row.address, fallback.address, 300), hours: cleanText(row.hours, fallback.hours, 160),
    creci: cleanText(row.creci, fallback.creci, 80), description: cleanText(row.description, fallback.description, 500),
    visible: bool(row.visible, fallback.visible),
  };
}
const blockTypes = new Set<EditorBlockType>(["categories","featured","rural","benefits","features","testimonials","announce","cta","banner","text","image","button","contact"]);
function sanitizeBlocks(input: Record<string, unknown>): EditorBlock[] {
  let rows: unknown[] = Array.isArray(input.blocks) ? input.blocks : [];
  if (!rows.length) {
    const order = cleanText(input.homeSectionsOrder, defaultAppearance.homeSectionsOrder, 300).split(",").map((item) => item.trim());
    const visibility: Record<string, boolean> = {
      categorias: input.showCategories !== false, destaques: input.showFeatured !== false,
      rural: input.showRuralBanner !== false, beneficios: input.showBenefits !== false,
      depoimentos: input.showTestimonials !== false, anuncie: input.showAnnounce !== false,
    };
    rows = [...defaultBlocks].sort((a, b) => {
      const ai = order.indexOf(a.id), bi = order.indexOf(b.id);
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
    }).map((item) => ({ ...item, visible: visibility[item.id] ?? item.visible }));
    if (cleanText(input.bannerTitle, "", 160)) {
      rows.unshift(block({
        id: "banner", type: "banner", title: cleanText(input.bannerTitle, "", 160),
        description: cleanText(input.bannerText, "", 500), imageUrl: safeUrl(input.bannerImageUrl),
        buttonLabel: "Saiba mais", buttonHref: safeLink(input.bannerHref, "#"), tone: "navy",
      }));
    }
  }
  const seen = new Set<string>();
  return rows.slice(0, 40).map((item, index) => {
    const row = asRecord(item);
    const type = blockTypes.has(row.type as EditorBlockType) ? row.type as EditorBlockType : "text";
    let id = cleanText(row.id, `${type}-${index + 1}`, 80).toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/^-+|-+$/g, "") || `${type}-${index + 1}`;
    while (seen.has(id)) id = `${id}-copia`;
    seen.add(id);
    return block({
      id, type, visible: bool(row.visible, true), eyebrow: cleanText(row.eyebrow, "", 120),
      title: cleanText(row.title, "Novo bloco", 220), description: cleanText(row.description, "", 800),
      text: cleanText(row.text, "", 5000), imageUrl: safeUrl(row.imageUrl), imageAlt: cleanText(row.imageAlt, "", 200),
      buttonLabel: cleanText(row.buttonLabel, "", 100), buttonHref: safeLink(row.buttonHref),
      align: row.align === "center" ? "center" : "left",
      tone: ["plain","soft","yellow","navy"].includes(String(row.tone)) ? row.tone as EditorBlock["tone"] : "plain",
      limit: clamp(row.limit, 8, 1, 24),
    });
  });
}

export function sanitizeAppearance(rawInput: unknown): AppearanceSettings {
  const input = asRecord(rawInput);
  const text = (key: keyof AppearanceSettings, max = 500) =>
    cleanText(input[key], String(defaultAppearance[key] ?? ""), max);
  const channels = asRecord(input.channels);
  const pages = asRecord(input.pages);
  const seo = asRecord(input.seo);
  const blocks = sanitizeBlocks(input);
  const visibleById = (id: string, fallback: boolean) => blocks.find((item) => item.id === id)?.visible ?? fallback;
  const pageText = (key: keyof AppearanceSettings["pages"], max = 12000) =>
    cleanText(pages[key], defaultAppearance.pages[key], max);
  const seoText = (key: keyof AppearanceSettings["seo"]) =>
    cleanText(seo[key], defaultAppearance.seo[key], 300);
  return {
    ...defaultAppearance,
    logoUrl: safeUrl(input.logoUrl, defaultAppearance.logoUrl),
    faviconUrl: safeUrl(input.faviconUrl, defaultAppearance.faviconUrl),
    ogImageUrl: safeUrl(input.ogImageUrl, defaultAppearance.ogImageUrl),
    siteName: text("siteName", 100) || defaultAppearance.siteName,
    primaryColor: color(input.primaryColor, defaultAppearance.primaryColor),
    secondaryColor: color(input.secondaryColor, defaultAppearance.secondaryColor),
    accentColor: color(input.accentColor, defaultAppearance.accentColor),
    textColor: color(input.textColor, defaultAppearance.textColor),
    backgroundColor: color(input.backgroundColor, defaultAppearance.backgroundColor),
    surfaceColor: color(input.surfaceColor, defaultAppearance.surfaceColor),
    mutedColor: color(input.mutedColor, defaultAppearance.mutedColor),
    headerBackground: color(input.headerBackground, defaultAppearance.headerBackground),
    headerTextColor: color(input.headerTextColor, defaultAppearance.headerTextColor),
    footerBackground: color(input.footerBackground, defaultAppearance.footerBackground),
    footerTextColor: color(input.footerTextColor, defaultAppearance.footerTextColor),
    fontFamily: font(input.fontFamily, defaultAppearance.fontFamily),
    displayFont: font(input.displayFont, defaultAppearance.displayFont),
    baseFontSize: clamp(input.baseFontSize, 16, 13, 22),
    headingScale: clamp(input.headingScale, 100, 75, 135),
    containerWidth: clamp(input.containerWidth, 1180, 900, 1600),
    sectionSpacing: clamp(input.sectionSpacing, 76, 32, 140),
    buttonRadius: clamp(input.buttonRadius, 11, 0, 40),
    cardRadius: clamp(input.cardRadius, 18, 0, 40),
    logoHeight: clamp(input.logoHeight, 34, 24, 120),
    headerSticky: bool(input.headerSticky, true), showHeaderCta: bool(input.showHeaderCta, true),
    headerCtaLabel: text("headerCtaLabel", 80), headerCtaHref: safeLink(input.headerCtaHref, "/anuncie-seu-imovel/"),
    menuItems: sanitizeLinks(input.menuItems, defaultAppearance.menuItems),
    socialLinks: sanitizeLinks(input.socialLinks, [], 10),
    footerText: text("footerText", 800), footerLinksTitle: text("footerLinksTitle", 100),
    footerContactTitle: text("footerContactTitle", 100), footerCopyright: text("footerCopyright", 160),
    footerLinks: sanitizeLinks(input.footerLinks, defaultAppearance.footerLinks),
    showFooterChannels: bool(input.showFooterChannels, true), showFooterSocial: bool(input.showFooterSocial, true),
    bannerTitle: text("bannerTitle", 160), bannerText: text("bannerText", 500),
    bannerImageUrl: safeUrl(input.bannerImageUrl), bannerHref: safeLink(input.bannerHref),
    heroEyebrow: text("heroEyebrow", 120), heroTitle: text("heroTitle", 220),
    heroDescription: text("heroDescription", 800), heroImageUrl: safeUrl(input.heroImageUrl, defaultAppearance.heroImageUrl),
    heroOverlay: clamp(input.heroOverlay, 84, 0, 95), heroAlign: input.heroAlign === "center" ? "center" : "left",
    heroButtonLabel: text("heroButtonLabel", 100), heroButtonHref: safeLink(input.heroButtonHref, "/imoveis/"),
    showHeroButton: bool(input.showHeroButton, false), showHeroSearch: bool(input.showHeroSearch, true),
    homeSectionsOrder: blocks.map((item) => item.id).join(","),
    showCategories: visibleById("categorias", true), showFeatured: visibleById("destaques", true),
    showRuralBanner: visibleById("rural", true), showBenefits: visibleById("beneficios", true),
    showTestimonials: visibleById("depoimentos", true), showAnnounce: visibleById("anuncie", true),
    phone: text("phone", 40), whatsapp: digits(input.whatsapp, defaultAppearance.whatsapp),
    whatsappMessage: text("whatsappMessage", 300), whatsappLabel: text("whatsappLabel", 100),
    showWhatsappFab: bool(input.showWhatsappFab, true), email: email(input.email, defaultAppearance.email),
    address: text("address", 300), hours: text("hours", 160), creci: text("creci", 80),
    channels: {
      urban: sanitizeChannel(channels.urban, defaultAppearance.channels.urban),
      rural: sanitizeChannel(channels.rural, defaultAppearance.channels.rural),
    },
    categories: Array.isArray(input.categories) ? input.categories.slice(0, 12).map((item) => {
      const row = asRecord(item);
      return { title: cleanText(row.title, "", 100), description: cleanText(row.description, "", 300),
        href: safeLink(row.href, "/imoveis/"), icon: cleanText(row.icon, "house", 30), visible: bool(row.visible, true) };
    }).filter((item) => item.title) : defaultAppearance.categories,
    features: Array.isArray(input.features) ? input.features.slice(0, 12).map((item, index) => {
      const row = asRecord(item);
      return { icon: cleanText(row.icon, String(index + 1).padStart(2, "0"), 10), title: cleanText(row.title, "", 140),
        description: cleanText(row.description, "", 500), visible: bool(row.visible, true) };
    }).filter((item) => item.title) : defaultAppearance.features,
    testimonials: Array.isArray(input.testimonials) ? input.testimonials.slice(0, 12).map((item) => {
      const row = asRecord(item);
      return { quote: cleanText(row.quote, "", 600), author: cleanText(row.author, "", 120), visible: bool(row.visible, true) };
    }).filter((item) => item.quote) : defaultAppearance.testimonials,
    blocks,
    pages: {
      aboutEyebrow: pageText("aboutEyebrow", 100), aboutTitle: pageText("aboutTitle", 220),
      aboutDescription: pageText("aboutDescription", 600), aboutBody: pageText("aboutBody"),
      aboutFeaturesEyebrow: pageText("aboutFeaturesEyebrow", 100), aboutFeaturesTitle: pageText("aboutFeaturesTitle", 220),
      contactEyebrow: pageText("contactEyebrow", 100), contactTitle: pageText("contactTitle", 220),
      contactDescription: pageText("contactDescription", 600), contactChannelsTitle: pageText("contactChannelsTitle", 140),
      announceEyebrow: pageText("announceEyebrow", 100), announceTitle: pageText("announceTitle", 260),
      announceDescription: pageText("announceDescription", 600), announceHowTitle: pageText("announceHowTitle", 140),
      announceHowText: pageText("announceHowText", 3000), announceCtaTitle: pageText("announceCtaTitle", 260),
      announceCtaText: pageText("announceCtaText", 800),
      propertiesEyebrow: pageText("propertiesEyebrow", 100), propertiesTitle: pageText("propertiesTitle", 260),
      propertiesDescription: pageText("propertiesDescription", 700), urbanEyebrow: pageText("urbanEyebrow", 100),
      urbanTitle: pageText("urbanTitle", 260), urbanDescription: pageText("urbanDescription", 700),
      ruralEyebrow: pageText("ruralEyebrow", 100), ruralTitle: pageText("ruralTitle", 260),
      ruralDescription: pageText("ruralDescription", 700), privacyTitle: pageText("privacyTitle", 180),
      privacyDescription: pageText("privacyDescription", 400), privacyBody: pageText("privacyBody", 20000),
      termsTitle: pageText("termsTitle", 180), termsDescription: pageText("termsDescription", 400),
      termsBody: pageText("termsBody", 20000),
    },
    seo: {
      homeTitle: seoText("homeTitle"), homeDescription: seoText("homeDescription"),
      aboutTitle: seoText("aboutTitle"), aboutDescription: seoText("aboutDescription"),
      contactTitle: seoText("contactTitle"), contactDescription: seoText("contactDescription"),
      announceTitle: seoText("announceTitle"), announceDescription: seoText("announceDescription"),
      propertiesTitle: seoText("propertiesTitle"), propertiesDescription: seoText("propertiesDescription"),
    },
  };
}

