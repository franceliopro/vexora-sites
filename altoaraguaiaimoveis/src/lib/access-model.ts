// Fluxo principal de acesso (decisão de 2026-12-23): o administrador cria o
// usuário com uma senha inicial — a padrão 123456 ou uma definida por ele — e
// entrega manualmente (WhatsApp etc.), sem depender de e-mail/SMTP. A senha
// inicial é de uso único: o primeiro login obriga a troca (must_change_password).

export const DEFAULT_INITIAL_PASSWORD = "123456";

/** Senha inicial informada pelo admin; vazio = senha padrão. */
export function resolveInitialPassword(input: unknown): string {
  const value = String(input ?? "").trim();
  return value || DEFAULT_INITIAL_PASSWORD;
}

export function isDefaultInitialPassword(password: string): boolean {
  return password === DEFAULT_INITIAL_PASSWORD;
}

/**
 * Valida a senha que o próprio usuário escolhe na troca obrigatória.
 * Retorna a mensagem de erro ou null se estiver válida.
 */
export function validateChosenPassword(next: string, current = ""): string | null {
  if (isDefaultInitialPassword(next)) {
    return "A nova senha não pode ser a senha padrão 123456. Escolha outra senha.";
  }
  if (next.length < 8) return "Use uma senha com pelo menos 8 caracteres.";
  if (current && current === next) return "A nova senha deve ser diferente da senha inicial.";
  return null;
}

export interface ManagedUserRef { id: string; role: string }

/**
 * Proteções do gerenciamento de usuários: administrador comum (com o módulo
 * "Gerenciar usuários" concedido) cria, redefine senha, exclui e transfere
 * imóveis no dia a dia, mas ninguém exclui a si mesmo e só o super
 * administrador mexe em outro super administrador.
 * Retorna a mensagem de bloqueio ou null se a ação é permitida.
 */
export function userManagementBlock(
  actor: ManagedUserRef,
  target: ManagedUserRef,
  action: "delete" | "update",
): string | null {
  if (action === "delete" && actor.id === target.id) {
    return "Você não pode excluir o próprio usuário.";
  }
  if (target.role === "super_admin" && actor.role !== "super_admin") {
    return action === "delete"
      ? "Somente o super administrador pode excluir outro super administrador."
      : "Somente o super administrador pode alterar outro super administrador.";
  }
  return null;
}

/**
 * Destino da transferência de imóveis ao excluir um usuário.
 * Vazio = manter os imóveis no site, sem dono. Retorna erro ou null.
 */
export function validateTransferRecipient(targetId: string, recipientId: string): string | null {
  if (recipientId && recipientId === targetId) {
    return "Escolha outro usuário para receber os imóveis — não pode ser o usuário que será excluído.";
  }
  return null;
}

/** Resumo pronto para o admin copiar e enviar manualmente ao novo usuário. */
export function buildAccessSummary(input: {
  name: string;
  email: string;
  initialPassword: string;
  origin: string;
}): string {
  const panelUrl = `${input.origin.replace(/\/$/, "")}/admin/`;
  return [
    `Olá, ${input.name}! Seu acesso ao painel da Alto Araguaia Imóveis foi criado.`,
    ``,
    `Painel: ${panelUrl}`,
    `Login (seu e-mail): ${input.email}`,
    `Senha inicial: ${input.initialPassword}`,
    ``,
    `Ao entrar pela primeira vez, o sistema vai pedir para você criar a sua própria senha.`,
  ].join("\n");
}
