// Zyvo Tracking — portaria pública de webhooks (Cloudflare Worker + D1)
// Recebe eventos de Telnyx/WhatsApp, Logzz e PAYT 24h, guarda na fila,
// e a Zyvo busca os pendentes. Nenhum segredo fica neste arquivo:
// WEBHOOK_TOKEN e PULL_TOKEN são secrets do Worker (wrangler secret put).
//
// Rotas:
//   POST /webhooks/whatsapp?token=...   (Telnyx)
//   POST /webhooks/logzz?token=...
//   POST /webhooks/payt?token=...
//   GET  /events?after=<id>&limit=100   (Authorization: Bearer PULL_TOKEN)
//   POST /events/ack                    { ids: [...] } (Bearer PULL_TOKEN)
//   GET  /health
//
// Schema D1 (rodar uma vez):
//   CREATE TABLE IF NOT EXISTS events (
//     id INTEGER PRIMARY KEY AUTOINCREMENT,
//     source TEXT NOT NULL,
//     payload TEXT NOT NULL,
//     received_at TEXT NOT NULL,
//     acked_at TEXT
//   );
//   CREATE INDEX IF NOT EXISTS idx_events_pending ON events(acked_at, id);

const SOURCES = new Set(["whatsapp", "logzz", "payt", "skale"]);

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function timingSafeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health") return json({ ok: true });

    // --- Recebimento de webhooks externos ---
    const match = url.pathname.match(/^\/webhooks\/([a-z]+)$/);
    if (match && request.method === "POST") {
      const source = match[1];
      if (!SOURCES.has(source)) return json({ error: "unknown source" }, 404);
      const token = url.searchParams.get("token") || request.headers.get("x-webhook-token") || "";
      if (!timingSafeEqual(token, env.WEBHOOK_TOKEN || "")) {
        return json({ error: "unauthorized" }, 401);
      }
      const raw = await request.text();
      // Guarda o payload bruto exatamente como veio; mapeamento é da Zyvo.
      await env.DB.prepare(
        "INSERT INTO events (source, payload, received_at) VALUES (?, ?, ?)"
      ).bind(source, raw, new Date().toISOString()).run();
      return json({ ok: true });
    }

    // --- Leitura da fila pela Zyvo (autenticada) ---
    const auth = request.headers.get("authorization") || "";
    const bearer = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    const authorized = timingSafeEqual(bearer, env.PULL_TOKEN || "");

    if (url.pathname === "/events" && request.method === "GET") {
      if (!authorized) return json({ error: "unauthorized" }, 401);
      const after = Number(url.searchParams.get("after") || 0);
      const limit = Math.min(Number(url.searchParams.get("limit") || 100), 500);
      const { results } = await env.DB.prepare(
        "SELECT id, source, payload, received_at FROM events WHERE acked_at IS NULL AND id > ? ORDER BY id ASC LIMIT ?"
      ).bind(after, limit).all();
      return json({ events: results });
    }

    if (url.pathname === "/events/ack" && request.method === "POST") {
      if (!authorized) return json({ error: "unauthorized" }, 401);
      const { ids } = await request.json().catch(() => ({ ids: [] }));
      if (!Array.isArray(ids) || ids.length === 0) return json({ ok: true, acked: 0 });
      const placeholders = ids.map(() => "?").join(",");
      const res = await env.DB.prepare(
        `UPDATE events SET acked_at = ? WHERE id IN (${placeholders}) AND acked_at IS NULL`
      ).bind(new Date().toISOString(), ...ids.map(Number)).run();
      return json({ ok: true, acked: res.meta?.changes ?? ids.length });
    }

    return json({ error: "not found" }, 404);
  },
};
