import { currentAdmin } from "./auth";
import { requireDb } from "./env";
import { hasPermission } from "./permissions";
import {
  defaultAppearance, sanitizeAppearance,
  type AppearanceSettings,
} from "../appearance-model";

export type {
  AppearanceChannel, AppearanceSettings, EditorBlock, EditorBlockType,
} from "../appearance-model";
export { defaultAppearance, defaultBlocks, sanitizeAppearance } from "../appearance-model";

const asRecord = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const cleanText = (value: unknown, fallback: string, max: number): string => typeof value === "string" && value.trim() ? value.trim().slice(0, max) : fallback;
async function readSetting(key: string): Promise<unknown | null> {
  const db = await requireDb();
  const row = await db.prepare("SELECT value_json FROM site_settings WHERE setting_key=?").bind(key).first<any>();
  if (!row) return null;
  try { return JSON.parse(row.value_json || "null"); } catch { return null; }
}
async function writeSetting(key: string, userId: string, value: unknown): Promise<void> {
  const db = await requireDb();
  await db.prepare(`INSERT INTO site_settings(setting_key,value_json,updated_by_user_id,updated_at)
    VALUES(?,?,?,datetime('now'))
    ON CONFLICT(setting_key) DO UPDATE SET value_json=excluded.value_json,
      updated_by_user_id=excluded.updated_by_user_id,updated_at=datetime('now')`)
    .bind(key, JSON.stringify(value), userId).run();
}

export async function getPublishedAppearance(): Promise<AppearanceSettings> {
  try {
    const value = await readSetting("appearance");
    return value ? sanitizeAppearance(value) : defaultAppearance;
  } catch { return defaultAppearance; }
}
export async function getDraftAppearance(): Promise<AppearanceSettings | null> {
  try {
    const value = await readSetting("appearance_draft");
    return value ? sanitizeAppearance(value) : null;
  } catch { return null; }
}
export async function getAppearance(request?: Request): Promise<AppearanceSettings> {
  if (request) {
    const url = new URL(request.url);
    if (url.searchParams.get("editor") === "1" && url.searchParams.get("draft") === "1") {
      const user = await currentAdmin(request);
      if (user && await hasPermission(user, "appearance", "view")) {
        return await getDraftAppearance() || await getPublishedAppearance();
      }
    }
  }
  return getPublishedAppearance();
}

export interface AppearanceVersion {
  id: string; createdAt: string; userId: string; label: string; appearance: AppearanceSettings;
}
export async function getAppearanceHistory(): Promise<AppearanceVersion[]> {
  try {
    const value = await readSetting("appearance_history");
    if (!Array.isArray(value)) return [];
    return value.slice(0, 20).map((item) => {
      const row = asRecord(item);
      return {
        id: cleanText(row.id, crypto.randomUUID(), 80), createdAt: cleanText(row.createdAt, "", 60),
        userId: cleanText(row.userId, "", 80), label: cleanText(row.label, "Versão anterior", 120),
        appearance: sanitizeAppearance(row.appearance),
      };
    });
  } catch { return []; }
}
async function pushHistory(userId: string, label: string): Promise<void> {
  const current = await getPublishedAppearance();
  const history = await getAppearanceHistory();
  history.unshift({ id: crypto.randomUUID(), createdAt: new Date().toISOString(), userId, label, appearance: current });
  await writeSetting("appearance_history", userId, history.slice(0, 20));
}
export async function saveDraftAppearance(userId: string, input: unknown): Promise<AppearanceSettings> {
  const value = sanitizeAppearance(input);
  await writeSetting("appearance_draft", userId, value);
  return value;
}
export async function publishAppearance(userId: string, input?: unknown, label = "Antes da publicação"): Promise<AppearanceSettings> {
  const value = sanitizeAppearance(input ?? await getDraftAppearance() ?? await getPublishedAppearance());
  await pushHistory(userId, label);
  await writeSetting("appearance", userId, value);
  await writeSetting("appearance_draft", userId, value);
  return value;
}
export async function restoreAppearance(userId: string, versionId: string): Promise<AppearanceSettings> {
  if (versionId === "default") return publishAppearance(userId, defaultAppearance, "Antes de restaurar o padrão");
  const version = (await getAppearanceHistory()).find((item) => item.id === versionId);
  if (!version) throw new Error("Versão não encontrada.");
  return publishAppearance(userId, version.appearance, "Antes de restaurar uma versão");
}
export async function saveAppearance(userId: string, input: unknown): Promise<AppearanceSettings> {
  return publishAppearance(userId, input);
}
