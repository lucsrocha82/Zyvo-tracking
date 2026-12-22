
// Mapeadores das plataformas conectadas. Campos conferidos nos testes oficiais.
// Meta e WhatsApp ficam fora por enquanto, a pedido do Lucca.

export function mapPayt(p) {
  const t = p.transaction || p;
  const total = Number(t.total_price || 0) / 100;
  const paid = t.payment_status === "approved" || p.event === "transaction.approved";
  return {
    platform: "PAYT",
    externalId: String(t.transaction_id || p.transaction_id || ""),
    product: p.product?.name || t.product?.name || "",
    customer: p.customer?.name || "",
    phone: p.customer?.phone || "",
    totalAmount: total,
    receivedAmount: paid ? total : 0,
    paymentMethod: t.payment_method || "",
    financialStatus: paid ? "aprovado" : "aguardando",
    city: p.customer?.city || null,
    state: p.customer?.state || null,
    utm: p.utm || {},
    isDemo: Boolean(p.test),
  };
}

export function mapLogzz(p) {
  const paid = ["paid", "approved", "pago"].includes(String(p.order_status || "").toLowerCase());
  return {
    platform: "Logzz",
    externalId: String(p.order_id || p.id || ""),
    product: p.products?.main?.product_name || p.product_name || "",
    customer: p.client_name || "",
    phone: p.client_phone || "",
    totalAmount: Number(p.order_final_price || 0),
    receivedAmount: paid ? Number(p.order_final_price || 0) : 0,
    paymentMethod: p.payment_method || "",
    operationalStatus: p.order_status || "novo",
    financialStatus: paid ? "aprovado" : "aguardando",
    city: p.client_city || null,
    state: p.client_state || null,
    utm: p.utm || {},
    isDemo: Boolean(p.test),
  };
}

export function mapSkale(p) {
  const t = p.transaction || p;
  const total = Number(t.total_price || 0);
  const paidAmount = Number(t.paid_amount || 0);
  const status = String(t.status || p.event || "").toLowerCase();
  // Regra da Skale: confirmado registra recebido, parcial registra parcial,
  // carrinho abandonado e recusado viram lead, nunca venda.
  const isLeadOnly = status.includes("abandoned") || status.includes("refused") || status.includes("declined");
  return {
    platform: "Skale",
    externalId: String(t.transaction_id || ""),
    product: p.product?.name || "",
    customer: p.customer?.name || "",
    phone: p.customer?.phone || "",
    totalAmount: total,
    receivedAmount: isLeadOnly ? 0 : paidAmount,
    paymentMethod: t.payment_method || "",
    financialStatus: isLeadOnly ? "lead" : paidAmount >= total && total > 0 ? "aprovado" : paidAmount > 0 ? "parcial" : "aguardando",
    city: p.customer?.city || null,
    state: p.customer?.state || null,
    utm: p.utm || {},
    isDemo: Boolean(p.test),
    leadOnly: isLeadOnly,
  };
}
