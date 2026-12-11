import type { AdminUser } from "./auth";
import { requireDb } from "./env";
import { errorJson } from "./http";

export const MODULES = ["properties","media","custom_fields","catalog","leads","users","appearance","backup","email"] as const;
export const ACTIONS = ["view","create","edit","delete","publish","manage","export"] as const;
export type ModuleName = typeof MODULES[number];
export type ActionName = typeof ACTIONS[number];

const defaults: Record<string, string[]> = {
  admin: [
    "properties:view","properties:create","properties:edit","properties:delete","properties:publish","properties:manage",
    "media:view","media:create","media:edit","media:delete","media:manage",
    "custom_fields:view","custom_fields:create","custom_fields:edit","custom_fields:delete","custom_fields:manage",
    "catalog:view","catalog:create","catalog:edit","catalog:delete","catalog:manage",
    "leads:view","leads:edit","leads:delete","leads:manage","appearance:view","email:view",
  ],
  editor: [
    "properties:view","properties:create","properties:edit","properties:delete","properties:publish",
    "media:view","media:create","media:edit","media:delete","catalog:view","custom_fields:view",
  ],
};

export async function hasPermission(user: AdminUser, module: ModuleName, action: ActionName): Promise<boolean> {
  if (user.role === "super_admin") return true;
  if ((defaults[user.role] || []).includes(`${module}:${action}`)) return true;
  try {
    const db = await requireDb();
    return Boolean(await db.prepare(
      "SELECT 1 AS ok FROM user_permissions WHERE user_id=? AND module=? AND action IN (?, 'manage') LIMIT 1",
    ).bind(user.id, module, action).first());
  } catch { return false; }
}

export async function requirePermission(user: AdminUser, module: ModuleName, action: ActionName): Promise<Response | null> {
  return await hasPermission(user, module, action)
    ? null
    : errorJson("Você não tem permissão para esta área. Peça acesso ao super administrador.", 403);
}

export interface UserScope { scope_type: string; scope_value: string }
export async function userScopes(user: AdminUser): Promise<UserScope[]> {
  if (user.role === "super_admin" || user.role === "admin") return [];
  try {
    const db = await requireDb();
    const { results } = await db.prepare("SELECT scope_type,scope_value FROM user_scopes WHERE user_id=?").bind(user.id).all<any>();
    return results;
  } catch { return []; }
}

export function matchesScopes(scopes: UserScope[], property: Record<string, unknown>): boolean {
  if (!scopes.length) return true;
  const values: Record<string, string> = {
    department: String(property.department_id || property.departmentId || ""),
    city: String(property.city || "").toLowerCase(),
    category: String(property.category_id || property.categoryId || property.category || ""),
    team: String(property.team_id || property.teamId || ""),
    purpose: String(property.purpose_id || property.purposeId || property.operation || ""),
  };
  const types = [...new Set(scopes.map((scope) => scope.scope_type))];
  return types.every((type) =>
    scopes.some((scope) => scope.scope_type === type && scope.scope_value.toLowerCase() === values[type].toLowerCase()));
}
