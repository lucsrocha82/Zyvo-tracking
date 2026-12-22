
import assert from "node:assert";
import { createStore, upsertOrder, addPayment } from "./orders.js";
import { mapPayt, mapLogzz, mapSkale } from "./mappers.js";
import { summarize } from "./money.js";

const store = createStore();
const payt = mapPayt({ test:false, transaction:{transaction_id:"T1", total_price:39000, payment_status:"pending", payment_method:"boleto"}, product:{name:"Kit 3"}, customer:{name:"Cliente", phone:"82999999999", city:"Maceió", state:"AL"} });
assert.equal(payt.totalAmount, 390);
assert.equal(payt.receivedAmount, 0);
let r = upsertOrder(store, payt);
assert.equal(r.created, true);
r = upsertOrder(store, { ...payt, receivedAmount:390, financialStatus:"aprovado" });
assert.equal(r.duplicate, true);
assert.equal(store.orders.length, 1);
assert.equal(store.orders[0].receivedAmount, 390);

const logzz = mapLogzz({ order_id:"L1", order_final_price:190, order_status:"paid", client_name:"A", products:{main:{product_name:"Kit 1"}} });
upsertOrder(store, logzz);

const skaleLead = mapSkale({ transaction:{transaction_id:"S1", total_price:590, paid_amount:0, status:"abandoned_cart"}, product:{name:"Kit 5"}, customer:{name:"B"} });
assert.equal(skaleLead.leadOnly, true);
assert.equal(skaleLead.receivedAmount, 0);

const s = summarize(store.orders);
assert.equal(s.billed, 580);
assert.equal(s.received, 580);

const store2 = createStore();
const o = upsertOrder(store2, { platform:"PAYT", externalId:"X1", totalAmount:190, receivedAmount:0 }).order;
addPayment(store2, o.id, 190);
assert.equal(o.financialStatus, "aprovado");
console.log("orders, mappers and dedupe ok");
