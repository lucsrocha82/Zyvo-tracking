# Zyvo Tracking

Plataforma de rastreamento comercial para operadores de X1, nutra e encapsulados.
A ideia central: separar faturamento de dinheiro recebido e mostrar lucro real,
não número bonito.

## O que a plataforma já faz

- Dashboard com lucro, faturamento, gasto, ROI e pedidos
- Sala de Comando com mapa de vendas por estado, feed de pedidos e alertas de prejuízo
- Pedidos com status operacional e financeiro separados, sem duplicar por ID externo
- CRM com etiquetas próprias, leads e recuperação de pagamento pendente
- Financeiro separando faturamento, receita recebida e lucro líquido realizado
- Integrações com Logzz, PAYT e Skale Tracking via webhooks
- Pedidos demonstrativos rotulados DEMO, fora dos números reais por padrão
- Notificação de venda nova e de pagamento aprovado em pedido existente

## Arquitetura atual

- App da plataforma (dashboard, CRM, financeiro, integrações)
- Portaria de webhooks em Cloudflare Worker + D1, em `webhook-relay/`,
  recebendo eventos 24h mesmo com o app fechado:
  - `POST /webhooks/logzz`
  - `POST /webhooks/payt`
  - `POST /webhooks/skale`
  - `POST /webhooks/whatsapp`
  - Fila de eventos lida pela plataforma com autenticação

## Regras que não se quebram

- Boleto gerado não é venda paga. Pedido criado não é dinheiro na conta.
- Dado demonstrativo nunca entra em número real.
- Nenhum segredo, chave ou token neste repositório. Segredos vivem no
  cofre seguro e nas variáveis de ambiente do servidor.
- Sem base real (produto com custo, investimento conectado), ROI mostra
  "Sem base ainda". Nunca inventar percentual.

## Preços oficiais (aprovados em 21/12/2026)

- Grátis: até 30 vendas aprovadas, sem cartão
- Essencial: R$ 97,90/mês, até 1.000 vendas aprovadas
- Profissional: R$ 197,90/mês, até 3.000 vendas aprovadas,
  com WhatsApp no CRM, etiquetas e recuperação de pagamento pendente
- Escala: R$ 397,90/mês, até 7.000 vendas aprovadas,
  excedente por venda aprovada acima disso

## Pendente

- Conectar Meta/Facebook para gasto de anúncio e ROAS real
- WhatsApp Business por coexistência via parceiro autorizado
- Domínio próprio apontado e controlando site, app e webhooks
- Cadastro de produto com custo para lucro e ROI com base real
