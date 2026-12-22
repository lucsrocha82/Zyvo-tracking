// Regras de dinheiro da Zyvo. Uma fonte só da verdade.
// Faturamento não é dinheiro recebido. Boleto gerado não é venda paga.

export function isReal(order) {
  return order && !order.isDemo && !order.demo;
}

export function receivedOf(order) {
  if (!isReal(order)) return 0;
  return Number(order.receivedAmount || 0);
}

export function billedOf(order) {
  if (!isReal(order)) return 0;
  return Number(order.totalAmount || 0);
}

export function summarize(orders) {
  const real = (orders || []).filter(isReal);
  const billed = real.reduce((s, o) => s + billedOf(o), 0);
  const received = real.reduce((s, o) => s + receivedOf(o), 0);
  return { orders: real.length, billed, received, pending: billed - received };
}

// ROI só existe com base real: recebido, custo e gasto. Sem base, null.
export function roi({ received = 0, productCost = 0, adSpend = 0, expenses = 0 }) {
  const cost = productCost + adSpend + expenses;
  if (!received || !cost) return null;
  return (received - cost) / cost;
}
