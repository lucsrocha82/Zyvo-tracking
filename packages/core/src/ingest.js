
// Ligação portaria -> plataforma própria.
// Evento da fila vira pedido salvo, sem duplicar, e alimenta Dashboard e Sala de Comando.
import { createStore, upsertOrder } from "./orders.js";
import { mapLogzz, mapPayt, mapSkale } from "./mappers.js";
import { summarize, roi } from "./money.js";

const mappers = { logzz: mapLogzz, payt: mapPayt, skale: mapSkale };

export function createPlatform() {
  return { store: createStore(), seenEvents: new Set(), leads: [] };
}

export function ingestRelayEvents(platform, events) {
  const ack = [];
  let processed = 0, duplicates = 0, leads = 0, ignored = 0;
  for (const event of events || []) {
    const eventId = event.id || event.eventId;
    if (eventId && platform.seenEvents.has(eventId)) { duplicates++; ack.push(eventId); continue; }
    const source = String(event.source || event.platform || "").toLowerCase();
    const mapper = mappers[source];
    if (!mapper) { ignored++; if (eventId) ack.push(eventId); continue; }
    const payload = event.payload || event.body || event;
    const mapped = mapper(payload);
    if (mapped.leadOnly) {
      platform.leads.push({ source: mapped.platform, externalId: mapped.externalId, customer: mapped.customer, phone: mapped.phone, reason: mapped.financialStatus });
      leads++;
    } else {
      const result = upsertOrder(platform.store, mapped);
      if (result.duplicate) duplicates++; else processed++;
    }
    if (eventId) { platform.seenEvents.add(eventId); ack.push(eventId); }
  }
  return { processed, duplicates, leads, ignored, ack };
}

// Persistência: estado inteiro em JSON, para salvar em banco ou arquivo.
export function serialize(platform) {
  return JSON.stringify({
    orders: platform.store.orders,
    seq: platform.store.seq,
    seenEvents: [...platform.seenEvents],
    leads: platform.leads,
  });
}

export function deserialize(json) {
  const data = JSON.parse(json);
  const platform = createPlatform();
  platform.store.orders = data.orders || [];
  platform.store.seq = data.seq || platform.store.orders.length;
  for (const order of platform.store.orders) {
    if (order.externalId) platform.store.byExternalId.set(`${order.platform}:${order.externalId}`, order);
  }
  platform.seenEvents = new Set(data.seenEvents || []);
  platform.leads = data.leads || [];
  return platform;
}

// Leitura para Dashboard, Pedidos e Sala de Comando.
export function readDashboard(platform, { productCost = 0, adSpend = 0, expenses = 0 } = {}) {
  const summary = summarize(platform.store.orders);
  const byPlatform = {};
  const byState = {};
  for (const order of platform.store.orders) {
    if (order.isDemo) continue;
    byPlatform[order.platform] = (byPlatform[order.platform] || 0) + 1;
    if (order.state && order.receivedAmount > 0) byState[order.state] = (byState[order.state] || 0) + 1;
  }
  return {
    ...summary,
    roi: roi({ received: summary.received, productCost, adSpend, expenses }),
    byPlatform,
    litStates: byState,
    leads: platform.leads.length,
    ordersList: platform.store.orders.filter(o => !o.isDemo),
  };
}
