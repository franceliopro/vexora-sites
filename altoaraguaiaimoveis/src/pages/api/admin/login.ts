import type { APIRoute } from "astro";
import { login } from "../../../lib/server/auth";
import { errorJson, json, readJson, sameOrigin } from "../../../lib/server/http";

export const POST: APIRoute = async ({ request }) => {
  if (!sameOrigin(request)) return errorJson("Pedido inválido.", 403);
  const body = await readJson(request);
  try {
    const result = await login(request, String(body.email || ""), String(body.password || ""));
    if ("error" in result) return errorJson(result.error, result.status);
    const response = json({ ok: true, user: result.user });
    result.headers.forEach((value, key) => response.headers.append(key, value));
    return response;
  } catch (error) {
    console.error("Login failed", error);
    return errorJson("Painel ainda não configurado no banco de dados.", 503);
  }
};
