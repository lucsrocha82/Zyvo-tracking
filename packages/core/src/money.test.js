import { summarize, roi } from "./money.js";
import assert from "node:assert";

const s = summarize([
  { totalAmount: 390, receivedAmount: 390 },
  { totalAmount: 190, receivedAmount: 0 },
  { totalAmount: 999, receivedAmount: 999, isDemo: true },
]);
assert.equal(s.orders, 2);
assert.equal(s.billed, 580);
assert.equal(s.received, 390);
assert.equal(s.pending, 190);
assert.equal(roi({ received: 0, adSpend: 100 }), null);
assert.ok(Math.abs(roi({ received: 390, productCost: 100, adSpend: 50 }) - 1.6) < 1e-9);
console.log("money rules ok");
