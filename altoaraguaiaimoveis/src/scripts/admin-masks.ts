import { applyMask, type MaskKind } from "../lib/masks";

// Detecta a máscara pelo nome do campo, caminho do editor ou data-mask explícito,
// para cobrir todos os formulários do painel (inclusive campos dinâmicos).
function detectMask(input: HTMLInputElement): MaskKind | null {
  const explicit = input.dataset.mask as MaskKind | undefined;
  if (explicit) return explicit;
  const key = (input.name || input.dataset.path || input.dataset.blockKey || "").toLowerCase();
  const leaf = key.split(".").pop() || key;
  if (["price", "rentprice", "condofee", "iptu"].includes(leaf)) return "currency";
  if (leaf.includes("whatsapp")) return "whatsapp";
  if (leaf === "phone" || leaf.includes("telefone") || leaf.endsWith("phone")) return "phone";
  if (leaf === "zipcode" || leaf === "cep") return "cep";
  if (leaf.includes("cnpj")) return "cnpj";
  if (leaf.includes("cpf")) return "cpf";
  if (leaf === "state" || leaf === "uf") return "uf";
  if (leaf === "creci") return "creci";
  if (["area", "builtarea", "landarea"].includes(leaf)) return "decimal";
  if (leaf === "latitude" || leaf === "longitude") return "decimal-signed";
  if (leaf === "herooverlay" || leaf === "headingscale") return "percent";
  if (["bedrooms", "suites", "bathrooms", "garage", "sortorder", "smtpport", "imapport", "synclimit",
       "logoheight", "basefontsize", "containerwidth", "sectionspacing", "buttonradius", "cardradius", "limit"].includes(leaf)) return "integer";
  return null;
}

const inputModeFor = (kind: MaskKind): string =>
  kind === "currency" || kind === "decimal" || kind === "decimal-signed" ? "decimal"
  : kind === "uf" || kind === "creci" ? "text" : "numeric";

function formatInput(input: HTMLInputElement, initial = false) {
  const kind = detectMask(input);
  if (!kind || input.type === "checkbox" || input.type === "file" || input.type === "color") return;
  if (input.type === "number") input.type = "text";
  input.inputMode = inputModeFor(kind);
  const { display, raw } = applyMask(kind, input.value, initial);
  if (input.value !== display) {
    const atEnd = input.selectionStart === input.value.length;
    input.value = display;
    if (atEnd && document.activeElement === input) {
      try { input.setSelectionRange(display.length, display.length); } catch { /* noop */ }
    }
  }
  input.dataset.rawValue = raw;
  input.dataset.maskReady = kind;
}

function scan(root: ParentNode) {
  root.querySelectorAll<HTMLInputElement>("input").forEach((input) => {
    if (!input.dataset.maskReady && detectMask(input)) formatInput(input, true);
  });
}

export function initAdminMasks() {
  scan(document);
  // Capture: formata antes dos handlers de submit/input das páginas,
  // para o valor salvo já sair formatado (e o rawValue, quando houver).
  document.addEventListener("input", (event) => {
    const input = event.target;
    if (input instanceof HTMLInputElement && detectMask(input)) formatInput(input);
  }, true);
  document.addEventListener("paste", (event) => {
    const input = event.target;
    if (input instanceof HTMLInputElement && detectMask(input)) {
      // O evento input logo em seguida reformata o conteúdo colado.
      requestAnimationFrame(() => formatInput(input));
    }
  }, true);
  document.addEventListener("blur", (event) => {
    const input = event.target;
    if (input instanceof HTMLInputElement && input.type === "email") {
      input.value = input.value.trim().toLowerCase();
    }
  }, true);
  // Campos criados dinamicamente (editor de aparência, catálogo, campos personalizados).
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach((node) => {
        if (node instanceof HTMLElement) scan(node);
      });
    }
  }).observe(document.body, { childList: true, subtree: true });
}
