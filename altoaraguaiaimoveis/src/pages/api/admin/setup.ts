import type { APIRoute } from "astro";
import { adminCount, createSession, hashPassword, MIN_PASSWORD_LENGTH, validSetupToken } from "../../../lib/server/auth";
import { requireDb } from "../../../lib/server/env";
import { errorJson, json, readJson, sameOrigin } from "../../../lib/server/http";

export const POST: APIRoute = async ({ request }) => {
  if (!sameOrigin(request)) return errorJson("Pedido inválido.", 403);
  const body = await readJson(request);
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return errorJson("Informe nome e e-mail válido.", 422);
  if (password.length < MIN_PASSWORD_LENGTH) return errorJson("Use uma senha com pelo menos 8 caracteres.", 422);
  try {
    if (await adminCount() > 0) return errorJson("O primeiro administrador já foi criado.", 409);
    if (!await validSetupToken(String(body.setupToken || ""))) {
      return errorJson("Código de instalação inválido ou não configurado.", 403);
    }
    const db = await requireDb();
    const id = crypto.randomUUID();
    await db.prepare("INSERT INTO admin_users(id,email,name,password_hash,role) VALUES(?,?,?,?, 'super_admin')")
      .bind(id, email, name, await hashPassword(password)).run();
    const response = json({ ok: true }, 201);
    (await createSession(id)).forEach((value, key) => response.headers.append(key, value));
    return response;
  } catch (error) {
    console.error("Admin setup failed", error);
    return errorJson("Não foi possível criar o administrador. Verifique o D1 e as migrations.", 503);
  }
};
