
// Pedidos e pagamentos com deduplicação. Venda repetida nunca entra duas vezes.
export function createStore() {
  return { orders: [], byExternalId: new Map(), seq: 0 };
}

export function upsertOrder(store, input) {
  const externalId = input.externalId ? `${input.platform}:${input.externalId}` : null;
  if (externalId && store.byExternalId.has(externalId)) {
    const existing = store.byExternalId.get(externalId);
    Object.assign(existing, {
      operationalStatus: input.operationalStatus ?? existing.operationalStatus,
      financialStatus: input.financialStatus ?? existing.financialStatus,
      receivedAmount: Math.max(existing.receivedAmount || 0, input.receivedAmount || 0),
      city: input.city ?? existing.city,
      state: input.state ?? existing.state,
    });
    return { order: existing, created: false, duplicate: true };
  }
  store.seq += 1;
  const order = {
    id: `ZYV-${String(store.seq).padStart(5, "0")}`,
    platform: input.platform,
    externalId: input.externalId || null,
    product: input.product || "",
    customer: input.customer || "",
    phone: input.phone || "",
    totalAmount: Number(input.totalAmount || 0),
    receivedAmount: Number(input.receivedAmount || 0),
    paymentMethod: input.paymentMethod || "",
    operationalStatus: input.operationalStatus || "novo",
    financialStatus: input.financialStatus || (input.receivedAmount > 0 ? "aprovado" : "aguardando"),
    city: input.city || null,
    state: input.state || null,
    utm: input.utm || {},
    isDemo: Boolean(input.isDemo),
    createdAt: input.createdAt || new Date().toISOString(),
  };
  store.orders.push(order);
  if (externalId) store.byExternalId.set(externalId, order);
  return { order, created: true, duplicate: false };
}

export function addPayment(store, orderId, amount) {
  const order = store.orders.find(o => o.id === orderId);
  if (!order) throw new Error("pedido nao encontrado");
  order.receivedAmount = Math.min(order.totalAmount, (order.receivedAmount || 0) + Number(amount || 0));
  order.financialStatus = order.receivedAmount >= order.totalAmount ? "aprovado" : "parcial";
  return order;
}
