
const pages=[
 ["dashboard","Dashboard","Lucro, faturamento, gasto, ROI e pedidos em tempo real."],
 ["comando","Sala de Comando","Onde sai venda, feed de pedidos e alertas com dado real."],
 ["pedidos","Pedidos","Operacional e financeiro separados, sem duplicar venda."],
 ["crm","CRM","Leads, etiquetas da Zyvo e recuperação."],
 ["trafego","Tráfego","Campanhas, gasto e criativo que paga."],
 ["produtos","Produtos","Custo, margem e desempenho por produto."],
 ["financeiro","Financeiro","Recebido, pendente, despesas e resultado."],
 ["integracoes","Integrações","Logzz, PAYT, Skale, Meta e WhatsApp."],
];
const nav=document.getElementById("nav"), view=document.getElementById("view");
const title=document.getElementById("pageTitle"), sub=document.getElementById("pageSub");
pages.forEach(([id,label])=>{const b=document.createElement("button");b.textContent=label;b.dataset.page=id;b.onclick=()=>show(id);nav.appendChild(b)});
const kpi=(label,value,note,hero="")=>`<article class="card kpi ${hero}"><small>${label}</small><strong>${value}</strong><span>${note}</span></article>`;
const empty=(t,d)=>`<div class="card empty"><h2>${t}</h2><p>${d}</p></div>`;
const views={
 dashboard:()=>`<div class="grid">
   ${kpi("Lucro realizado","Sem base ainda","Cadastre produto com custo e conecte a Meta","hero")}
   ${kpi("Faturamento","R$ 0,00","Pedidos reais do período")}
   ${kpi("Recebido","R$ 0,00","Dinheiro que caiu de verdade")}
   ${kpi("ROI","Sem base ainda","Sem inventar percentual")}
 </div><div class="grid2" style="margin-top:16px">
   <div class="card"><h2>Vendas por plataforma</h2><p class="muted">Logzz, PAYT e Skale entram pela portaria, mesmo com o app fechado.</p>${empty("Nenhuma venda real no período","Pedido demonstrativo fica fora daqui.")}</div>
   <div class="card"><h2>Alertas</h2><p class="muted">Alerta de prejuízo só com causa, valor real e ação sugerida.</p>${empty("Sem alerta falso","Sem dado real, nenhum alerta.")}</div>
 </div>`,
 comando:()=>`<div class="card"><h2>Mapa de vendas</h2><p class="muted">Estado acende quando pedido real traz cidade. Sem cidade, nenhum ponto inventado.</p>
 <div class="map">${["SP","RJ","MG","BA","PR","SC","RS","GO","CE","PE"].map(s=>`<div class="state"><b>${s}</b><span>sem venda real</span></div>`).join("")}</div></div>
 <div class="grid2" style="margin-top:16px"><div class="card"><h2>Feed de pedidos</h2><div class="feed"><div>Nenhum pedido real novo agora.</div></div></div>
 <div class="card"><h2>Prejuízo sob controle</h2><p class="muted">WhatsApp banido, lead sem resposta, criativo que queima caixa e entrega frustrada aparecem aqui com ação sugerida.</p></div></div>`,
 pedidos:()=>`<div class="card"><h2>Pedidos reais</h2><table><thead><tr><th>Pedido</th><th>Plataforma</th><th>Produto</th><th>Valor</th><th>Recebido</th><th>Status</th></tr></thead>
 <tbody><tr><td colspan="6" class="muted">Nenhum pedido real listado nesta estrutura inicial. Demonstrativos ficam marcados DEMO e fora dos totais.</td></tr></tbody></table></div>`,
 crm:()=>`<div class="grid3">${["Novo lead","Em conversa","Pagamento pendente"].map(c=>`<div class="card"><h2>${c}</h2><p class="muted">Etiquetas da Zyvo organizam aqui. Etiqueta do app WhatsApp não sincroniza pela API oficial.</p></div>`).join("")}</div>`,
 trafego:()=>`<div class="grid">${kpi("Gasto Meta","Não conectado","Conecte a Meta para gasto real")}${kpi("CPL","Sem base","Lead real por campanha")}${kpi("CPA","Sem base","Contra comissão recebida")}${kpi("ROAS","Sem base","Nunca sobre faturamento bruto")}</div>
 <p class="muted" style="margin-top:16px">Sugestão de pausar ou escalar é só sugestão. Campanha só muda com ordem do Lucca.</p>`,
 produtos:()=>empty("Nenhum produto com custo cadastrado","Sem custo, lucro e ROI não têm base. Cadastre o produto real para destravar."),
 financeiro:()=>`<div class="grid">${kpi("Recebido","R$ 0,00","Dinheiro na conta")}${kpi("Pendente","R$ 0,00","Boleto e After Pay aguardando")}${kpi("Despesas","R$ 0,00","Produto, frete, taxas e operação")}${kpi("Resultado","Sem base ainda","Realizado separado do projetado")}</div>`,
 integracoes:()=>`<div class="grid3">${[["Logzz","Conectada","ok"],["PAYT","Conectada","ok"],["Skale Tracking","Conectada","ok"],["Meta / Facebook","Não conectada","warn"],["WhatsApp Business","Aguardando Telnyx Paid","warn"],["Portaria Cloudflare","Ativa","ok"]].map(([n,s,c])=>`<div class="card"><h2>${n}</h2><span class="badge ${c}">${s}</span><p class="muted">Chave e token nunca aparecem na tela nem no código.</p></div>`).join("")}</div>`,
};
function show(id){
 document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.page===id));
 const p=pages.find(x=>x[0]===id); title.textContent=p[1]; sub.textContent=p[2]; view.innerHTML=views[id]();
 location.hash=id;
}
document.getElementById("themeBtn").onclick=e=>{
 const root=document.documentElement, dark=root.dataset.theme!=="dark";
 root.dataset.theme=dark?"dark":"light"; e.target.textContent=dark?"Tema claro":"Tema escuro";
};
show(location.hash.replace("#","") in views ? location.hash.replace("#","") : "dashboard");
