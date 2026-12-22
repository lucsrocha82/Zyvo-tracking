# Portaria de webhooks (Cloudflare Worker)

Recebe eventos de Logzz, PAYT, Skale e WhatsApp 24h, mesmo com o app
da Zyvo fechado, e guarda numa fila (D1). A plataforma busca os eventos
pendentes e processa sem duplicar.

## Rotas

- `POST /webhooks/logzz`, `/webhooks/payt`, `/webhooks/skale`, `/webhooks/whatsapp`
  Autenticação por token na query ou no header `x-webhook-token`.
- `GET /events?after=<id>&limit=100` com `Authorization: Bearer`
- `POST /events/ack` com `{ ids: [...] }` e o mesmo Bearer
- `GET /health`

## Segredos

`WEBHOOK_TOKEN` e `PULL_TOKEN` são secrets do Worker, configurados no
painel da Cloudflare ou com `wrangler secret put`. Nunca neste repositório,
nunca no chat.
