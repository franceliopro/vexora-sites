import type { APIRoute } from "astro";
import { audit } from "../../../../lib/server/auth";
import { isResponse, requireAdmin } from "../../../../lib/server/admin-api";
import { requirePermission } from "../../../../lib/server/permissions";
import { requireDb } from "../../../../lib/server/env";
export const GET: APIRoute = async ({ request, url }) => {
  const user = await requireAdmin(request, false); if (isResponse(user)) return user;
  const denied = await requirePermission(user, "backup", "export"); if (denied) return denied;
  const db = await requireDb();
  const includeMediaData = url.searchParams.get("media") === "1";
  const tables = ["departments","service_teams","property_categories","property_purposes","property_types","locations","properties","property_features","custom_fields","custom_field_values","leads","site_settings"];
  const data: Record<string, unknown> = {};
  for (const table of tables) {
    try { data[table] = (await db.prepare(`SELECT * FROM ${table}`).all<any>()).results; }
    catch { data[table] = []; }
  }
  if (Array.isArray(data.site_settings)) {
    data.site_settings = data.site_settings.filter((row: any) => row.setting_key !== "email_settings");
  }
  const media = (await db.prepare(`SELECT id,property_id,purpose,storage_provider,storage_key,url,filename,content_type,size_bytes,alt_text,sort_order,is_cover,uploaded_by_user_id,created_at ${includeMediaData ? ",blob_data" : ""} FROM media_assets`).all<any>()).results;
  data.media_assets = media.map((row: any) => ({
    ...row,
    blob_data_base64: row.blob_data ? btoa(String.fromCharCode(...new Uint8Array(row.blob_data))) : undefined,
    blob_data: undefined,
  }));
  data.users = (await db.prepare("SELECT id,email,name,role,active,created_at FROM admin_users").all<any>()).results;
  await audit(user.id, "export", "backup", "", { includeMediaData });
  return new Response(JSON.stringify({ exportedAt: new Date().toISOString(), version: 1, data }, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="alto-araguaia-backup-${new Date().toISOString().slice(0,10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
};
