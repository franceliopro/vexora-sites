import type { APIRoute } from "astro";
import { logout } from "../../../lib/server/auth";
import { json, requireCsrf, errorJson } from "../../../lib/server/http";

export const POST: APIRoute = async ({ request }) => {
  if (!requireCsrf(request)) return errorJson("Pedido inválido.", 403);
  const response = json({ ok: true });
  (await logout(request)).forEach((value, key) => response.headers.append(key, value));
  return response;
};
