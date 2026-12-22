
import assert from "node:assert";
import { createPlatform, ingestRelayEvents, serialize, deserialize, readDashboard } from "./ingest.js";

const platform = createPlatform();
const events = [
  { id:"e1", source:"payt", payload:{ transaction:{transaction_id:"T190", total_price:19000, payment_status:"pending", payment_method:"boleto"}, product:{name:"Kit 1"}, customer:{name:"Cliente", city:"Maceió", state:"AL"} } },
  { id:"e1", source:"payt", payload:{ transaction:{transaction_id:"T190", total_price:19000, payment_status:"pending"} } },
  { id:"e2", source:"logzz", payload:{ order_id:"L1", order_final_price:390, order_status:"paid", client_name:"A", client_city:"São Paulo", client_state:"SP", products:{main:{product_name:"Kit 3"}} } },
  { id:"e3", source:"skale", payload:{ transaction:{transaction_id:"S1", total_price:590, paid_amount:0, status:"abandoned_cart"}, product:{name:"Kit 5"}, customer:{name:"B", phone:"11999999999"} } },
  { id:"e4", source:"payt", payload:{ test:true, transaction:{transaction_id:"DEMO1", total_price:99900, payment_status:"approved"}, product:{name:"Demo"}, customer:{name:"Demo"} } },
];
let r = ingestRelayEvents(platform, events);
assert.equal(r.processed, 3);
assert.equal(r.duplicates, 1);
assert.equal(r.leads, 1);
assert.equal(r.ack.length, 5);

let dash = readDashboard(platform);
assert.equal(dash.orders, 2);
assert.equal(dash.billed, 580);
assert.equal(dash.received, 390);
assert.equal(dash.pending, 190);
assert.equal(dash.roi, null);
assert.deepEqual(dash.litStates, { SP: 1 });
assert.equal(dash.leads, 1);

// Persistência: salvar e recarregar mantém deduplicação.
const restored = deserialize(serialize(platform));
r = ingestRelayEvents(restored, events);
assert.equal(r.processed, 0);
dash = readDashboard(restored, { productCost:100, adSpend:50 });
assert.equal(dash.received, 390);
assert.ok(Math.abs(dash.roi - 1.6) < 1e-9);
console.log("ingest, persistence, dashboard and parity rules ok");
