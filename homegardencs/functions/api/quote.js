// Quote request endpoint (Cloudflare Pages Function).
//
// PREVIEW STUB: validates the payload and returns success WITHOUT
// storing or sending anything. Before the domain switch, wire this to
// the real destination (Nova Véxora inbox / email) and remove the
// `preview: true` flag. Never pretend a lead was delivered while this
// stub is in place — the form copy says so during preview.
export async function onRequestPost({ request }) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ ok: false, error: 'Invalid request.' }, 400);
  }
  const name = String(data.name || '').trim();
  const contact = String(data.contact || '').trim();
  const service = String(data.service || '').trim();
  if (!name || !contact || !service) {
    return json(
      { ok: false, error: 'Please add your name, a phone or email, and a service.' },
      422,
    );
  }
  if (name.length > 120 || contact.length > 160 || service.length > 80) {
    return json({ ok: false, error: 'One of the fields is too long.' }, 422);
  }
  return json({ ok: true, preview: true });
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}
