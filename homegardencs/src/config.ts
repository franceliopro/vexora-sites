// Verified facts captured from homegardencs.com on 2026-12-26.
// Do not invent contact data: no phone or email was published on the
// current site, so the quote form is the contact path for now.
export const business = {
  name: 'Home & Garden Cleaning Services',
  city: 'Columbus',
  state: 'OH',
  address: '3917 Cypress Club Way',
  zip: '43219',
  since: 2022,
  hours: [
    { days: 'Monday – Friday', time: '8:00 AM – 6:00 PM' },
    { days: 'Saturday', time: '9:00 AM – 4:00 PM' },
  ],
};

// NOVA VÉXORA CHATBOT SLOT -------------------------------------------------
// Future integration point for the Nova Véxora chatbot widget.
// When Francélio presents Nova Véxora, set enabled=true and load its
// widget script in src/layouts/Layout.astro at the marked slot.
// Until then nothing is rendered — no fake chatbot.
export const novaVexoraChatbot = {
  enabled: false,
  widgetScriptUrl: '', // TODO(nova-vexora): widget script URL
  companyId: '', // TODO(nova-vexora): company/channel identifier
};
