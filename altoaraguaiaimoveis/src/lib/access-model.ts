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
