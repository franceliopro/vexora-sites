import { site } from "../../data/site.config";
import { requireDb } from "./env";

export interface AppearanceSettings {
  logoUrl: string; primaryColor: string; accentColor: string; textColor: string;
  fontFamily: string; displayFont: string;
  headerCtaLabel: string; headerCtaHref: string; footerText: string;
  bannerTitle: string; bannerText: string; bannerImageUrl: string; bannerHref: string;
  heroTitle: string; heroDescription: string; homeSectionsOrder: string;
  showCategories: boolean; showFeatured: boolean; showRuralBanner: boolean;
  showBenefits: boolean; showTestimonials: boolean; showAnnounce: boolean;
  phone: string; whatsapp: string; email: string; address: string; hours: string; creci: string;
}
export const defaultAppearance: AppearanceSettings = {
  logoUrl: site.logo, primaryColor: "#082d54", accentColor: "#fefd04", textColor: "#183b5e",
  fontFamily: "DM Sans", displayFont: "Manrope",
  headerCtaLabel: "Anuncie seu imóvel", headerCtaHref: "/anuncie-seu-imovel/",
  footerText: "Seu próximo capítulo começa aqui. Compra, locação e imóveis rurais com atendimento próximo.",
  bannerTitle: "", bannerText: "", bannerImageUrl: "", bannerHref: "",
  heroTitle: site.hero.title, heroDescription: site.hero.description,
  homeSectionsOrder: "categorias,destaques,rural,beneficios,depoimentos,anuncie",
  showCategories: true, showFeatured: true, showRuralBanner: true,
  showBenefits: true, showTestimonials: true, showAnnounce: true,
  phone: site.phone, whatsapp: site.whatsapp, email: site.email,
  address: site.address, hours: site.hours, creci: site.creci,
};
const color = (value: unknown, fallback: string) =>
  /^#[0-9a-f]{6}$/i.test(String(value || "")) ? String(value) : fallback;
const safeUrl = (value: unknown, fallback = "") => {
  const raw = String(value || "").trim().slice(0, 1000);
  return raw.startsWith("/") || /^https:\/\//i.test(raw) ? raw : fallback;
};
export function sanitizeAppearance(input: Record<string, unknown>): AppearanceSettings {
  const text = (key: keyof AppearanceSettings, max = 500) =>
    String(input[key] ?? defaultAppearance[key]).trim().slice(0, max);
  return {
    ...defaultAppearance,
    logoUrl: safeUrl(input.logoUrl, defaultAppearance.logoUrl),
    primaryColor: color(input.primaryColor, defaultAppearance.primaryColor),
    accentColor: color(input.accentColor, defaultAppearance.accentColor),
    textColor: color(input.textColor, defaultAppearance.textColor),
    fontFamily: text("fontFamily", 80).replace(/[^a-zA-Z0-9 ,-]/g, "") || defaultAppearance.fontFamily,
    displayFont: text("displayFont", 80).replace(/[^a-zA-Z0-9 ,-]/g, "") || defaultAppearance.displayFont,
    headerCtaLabel: text("headerCtaLabel", 80), headerCtaHref: safeUrl(input.headerCtaHref, "/anuncie-seu-imovel/"),
    footerText: text("footerText", 500), bannerTitle: text("bannerTitle", 160),
    bannerText: text("bannerText", 500), bannerImageUrl: safeUrl(input.bannerImageUrl),
    bannerHref: safeUrl(input.bannerHref), heroTitle: text("heroTitle", 160),
    heroDescription: text("heroDescription", 500),
    homeSectionsOrder: text("homeSectionsOrder", 200).replace(/[^a-z,-]/g, ""),
    showCategories: input.showCategories !== false, showFeatured: input.showFeatured !== false,
    showRuralBanner: input.showRuralBanner !== false, showBenefits: input.showBenefits !== false,
    showTestimonials: input.showTestimonials !== false, showAnnounce: input.showAnnounce !== false,
    phone: text("phone", 40), whatsapp: text("whatsapp", 30).replace(/\D/g, ""),
    email: text("email", 160), address: text("address", 300), hours: text("hours", 160),
    creci: text("creci", 80),
  };
}
export async function getAppearance(): Promise<AppearanceSettings> {
  try {
    const db = await requireDb();
    const row = await db.prepare("SELECT value_json FROM site_settings WHERE setting_key='appearance'").first<any>();
    return row ? sanitizeAppearance(JSON.parse(row.value_json || "{}")) : defaultAppearance;
  } catch { return defaultAppearance; }
}
export async function saveAppearance(userId: string, input: Record<string, unknown>): Promise<AppearanceSettings> {
  const value = sanitizeAppearance(input);
  const db = await requireDb();
  await db.prepare(`INSERT INTO site_settings(setting_key,value_json,updated_by_user_id,updated_at)
    VALUES('appearance',?,?,datetime('now'))
    ON CONFLICT(setting_key) DO UPDATE SET value_json=excluded.value_json,
      updated_by_user_id=excluded.updated_by_user_id,updated_at=datetime('now')`)
    .bind(JSON.stringify(value), userId).run();
  return value;
}
