import { defineMiddleware } from "astro:middleware";
import { currentAdmin } from "./lib/server/auth";

export const onRequest = defineMiddleware(async (context, next) => {
  const path = context.url.pathname;
  const publicAdmin = ["/admin/login/", "/admin/setup/", "/admin/redefinir-senha/"];
  if (path.startsWith("/admin/") && !publicAdmin.includes(path)) {
    const user = await currentAdmin(context.request);
    if (!user) return context.redirect("/admin/login/");
    if (user.mustChangePassword && path !== "/admin/trocar-senha/") {
      return context.redirect("/admin/trocar-senha/");
    }
  }
  if (path.startsWith("/api/admin/") && context.request.method !== "GET") {
    const allowed = ["/api/admin/login/", "/api/admin/setup/", "/api/admin/logout/", "/api/admin/change-password/", "/api/admin/reset-password/"];
    if (!allowed.includes(path)) {
      const user = await currentAdmin(context.request);
      if (user?.mustChangePassword) {
        return new Response(JSON.stringify({ ok: false, error: "Troque a senha temporária para continuar." }), {
          status: 403, headers: { "Content-Type": "application/json" },
        });
      }
    }
  }
  return next();
});
