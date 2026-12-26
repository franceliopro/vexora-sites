// Site content/data lives in src/data/site.ts.
// This file holds integration flags only.

// NOVA VÉXORA CHATBOT SLOT -------------------------------------------------
// Future integration point for the Nova Véxora chatbot widget, isolated
// in src/components/NovaVexoraChatbot.astro. When Francélio presents
// Nova Véxora, set enabled=true and fill the fields below.
// Until then nothing is rendered — no fake chatbot.
export const novaVexoraChatbot = {
  enabled: false,
  widgetScriptUrl: '', // TODO(nova-vexora): widget script URL
  companyId: '', // TODO(nova-vexora): company/channel identifier
};
