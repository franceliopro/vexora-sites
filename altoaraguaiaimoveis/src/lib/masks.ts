// Máscaras brasileiras do painel: formatação de exibição e valor bruto (raw)
// que deve ser salvo. Usado ao digitar, colar e ao carregar registro existente.
export type MaskKind =
  | "currency" | "phone" | "whatsapp" | "cep" | "cpf" | "cnpj" | "cpf-cnpj"
  | "decimal" | "decimal-signed" | "integer" | "percent" | "uf" | "creci" | "date-br";

export const onlyDigits = (value: unknown): string => String(value ?? "").replace(/\D/g, "");

const groupThousands = (digits: string): string =>
  digits.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** Telefone BR: (66) 3481-2792, (66) 99600-2211 ou +55 (66) 99600-2211. */
export function formatPhoneBR(value: unknown): string {
  let d = onlyDigits(value);
  let prefix = "";
  if (d.length > 11 && d.startsWith("55")) { prefix = "+55 "; d = d.slice(2); }
  d = d.slice(0, 11);
  if (!d) return prefix.trim();
  if (d.length <= 2) return `${prefix}(${d}`;
  const ddd = d.slice(0, 2); const rest = d.slice(2);
  if (rest.length <= 4) return `${prefix}(${ddd}) ${rest}`;
  const cut = rest.length > 8 ? 5 : 4;
  return `${prefix}(${ddd}) ${rest.slice(0, cut)}-${rest.slice(cut)}`;
}

/** Valor bruto do WhatsApp: só dígitos com DDI (adiciona 55 se vier só DDD+número). */
export function whatsappRaw(value: unknown): string {
  const d = onlyDigits(value);
  if (d.length === 10 || d.length === 11) return `55${d}`;
  return d;
}

/** Moeda a partir dos dígitos digitados (centavos): 65000000 -> R$ 650.000,00. */
export function formatCurrencyFromDigits(value: unknown): string {
  const d = onlyDigits(value).slice(0, 15);
  if (!d) return "";
  const cents = d.padStart(3, "0");
  return `R$ ${groupThousands(cents.slice(0, -2))},${cents.slice(-2)}`;
}

/** Moeda a partir de um número em reais vindo do banco: 650000 -> R$ 650.000,00. */
export function formatCurrencyFromReais(value: unknown): string {
  if (value === null || value === undefined || value === "") return "";
  const text = String(value).trim();
  if (/R\$|,/.test(text)) return formatCurrencyFromDigits(text);
  const n = Number(text);
  if (!Number.isFinite(n)) return formatCurrencyFromDigits(text);
  return formatCurrencyFromDigits(String(Math.round(Math.abs(n) * 100)));
}

/** Decimal pt-BR ao digitar: 1234,5 -> 1.234,5 (preserva vírgula final). */
export function formatDecimalBR(value: unknown, maxDecimals = 2, signed = false): string {
  let text = String(value ?? "").trim();
  const negative = signed && text.startsWith("-");
  text = text.replace(/[^\d.,]/g, "");
  if (!text) return negative ? "-" : "";
  let intPart = ""; let decPart: string | null = null;
  if (text.includes(",")) {
    const [i, ...rest] = text.split(",");
    intPart = onlyDigits(i); decPart = onlyDigits(rest.join("")).slice(0, maxDecimals);
  } else if (/^\d{1,3}(\.\d{3})+$/.test(text)) {
    intPart = onlyDigits(text);
  } else if (text.includes(".")) {
    const [i, ...rest] = text.split(".");
    intPart = onlyDigits(i); decPart = onlyDigits(rest.join("")).slice(0, maxDecimals);
  } else {
    intPart = onlyDigits(text);
  }
  const grouped = groupThousands(intPart || "0");
  return `${negative ? "-" : ""}${grouped}${decPart === null ? "" : `,${decPart}`}`;
}

/** Decimal vindo do banco (número JS): 1234.5 -> 1.234,50. */
export function formatDecimalFromNumber(value: unknown, maxDecimals = 2, signed = false): string {
  if (value === null || value === undefined || value === "") return "";
  const text = String(value).trim();
  if (text.includes(",")) return formatDecimalBR(text, maxDecimals, signed);
  const n = Number(text);
  if (!Number.isFinite(n)) return formatDecimalBR(text, maxDecimals, signed);
  return n.toLocaleString("pt-BR", {
    minimumFractionDigits: Math.min(2, maxDecimals),
    maximumFractionDigits: maxDecimals,
  });
}

export function formatIntegerBR(value: unknown): string {
  const d = onlyDigits(value).slice(0, 12);
  return d ? groupThousands(d) : "";
}

export function formatCep(value: unknown): string {
  const d = onlyDigits(value).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

export function formatCpf(value: unknown): string {
  const d = onlyDigits(value).slice(0, 11);
  return d.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function formatCnpj(value: unknown): string {
  const d = onlyDigits(value).slice(0, 14);
  return d.replace(/(\d{2})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1/$2").replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

export function formatCpfCnpj(value: unknown): string {
  return onlyDigits(value).length > 11 ? formatCnpj(value) : formatCpf(value);
}

export function formatDateBR(value: unknown): string {
  const d = onlyDigits(value).slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

/** dd/mm/aaaa -> aaaa-mm-dd (valor bruto para salvar). */
export function dateBRToIso(value: unknown): string {
  const d = onlyDigits(value);
  if (d.length !== 8) return String(value ?? "");
  return `${d.slice(4)}-${d.slice(2, 4)}-${d.slice(0, 2)}`;
}

export interface MaskResult { display: string; raw: string }

/** Formata conforme o tipo. `initial=true` quando o valor veio do banco. */
export function applyMask(kind: MaskKind, value: unknown, initial = false): MaskResult {
  const text = String(value ?? "");
  switch (kind) {
    case "currency": {
      const display = initial ? formatCurrencyFromReais(text) : formatCurrencyFromDigits(text);
      return { display, raw: display };
    }
    case "phone": { const display = formatPhoneBR(text); return { display, raw: display }; }
    case "whatsapp": { const display = formatPhoneBR(text); return { display, raw: whatsappRaw(text) }; }
    case "cep": { const display = formatCep(text); return { display, raw: display }; }
    case "cpf": { const display = formatCpf(text); return { display, raw: display }; }
    case "cnpj": { const display = formatCnpj(text); return { display, raw: display }; }
    case "cpf-cnpj": { const display = formatCpfCnpj(text); return { display, raw: display }; }
    case "decimal": {
      const display = initial ? formatDecimalFromNumber(text) : formatDecimalBR(text);
      return { display, raw: display };
    }
    case "decimal-signed": {
      const display = initial ? formatDecimalFromNumber(text, 7, true) : formatDecimalBR(text, 7, true);
      return { display, raw: display };
    }
    case "integer": { const display = formatIntegerBR(text); return { display, raw: onlyDigits(text) }; }
    case "percent": {
      const d = onlyDigits(text).slice(0, 3);
      return { display: d ? `${d}%` : "", raw: d };
    }
    case "uf": { const display = text.replace(/[^a-zA-Z]/g, "").slice(0, 2).toUpperCase(); return { display, raw: display }; }
    case "creci": { const display = text.toUpperCase().slice(0, 30); return { display, raw: display.trim() }; }
    case "date-br": { const display = formatDateBR(text); return { display, raw: dateBRToIso(display) }; }
  }
}
