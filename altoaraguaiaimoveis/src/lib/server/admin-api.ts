import { currentAdmin, type AdminUser } from "./auth";
import { errorJson, requireCsrf } from "./http";

export async function requireAdmin(request: Request, write = true): Promise<AdminUser | Response> {
  const user = await currentAdmin(request);
  if (!user) return errorJson("Faça login para continuar.", 401);
  if (write && !requireCsrf(request)) {
    return errorJson("Sessão expirada ou pedido inválido. Recarregue a página e tente novamente.", 403);
  }
  return user;
}

export const isResponse = (value: AdminUser | Response): value is Response => value instanceof Response;

export async function requireAdministrator(request: Request, write = true): Promise<AdminUser | Response> {
  const user = await requireAdmin(request, write);
  if (isResponse(user)) return user;
  if (user.role !== "admin" && user.role !== "super_admin") return errorJson("Somente o administrador pode alterar esta configuração.", 403);
  return user;
}
