# Arquitetura da Zyvo Tracking própria

Meta: plataforma inteira versionada neste repositório e com deploy próprio no domínio zyvotrack.com.br, sem depender do app atual. O app atual segue operando até a versão própria passar nos mesmos testes com dados reais. Nada de trocar no escuro.

## Peças
- apps/web: interface da plataforma (Dashboard, Sala de Comando, Pedidos, CRM, Tráfego, Produtos, Financeiro, Integrações)
- webhook-relay: portaria Cloudflare que já recebe Logzz, PAYT, Skale e WhatsApp e guarda eventos sem duplicar
- packages/core: regras de dinheiro e de pedido, uma fonte só da verdade

## Regras de dinheiro (packages/core)
- Faturamento não é dinheiro recebido
- Boleto gerado não é venda paga
- Lucro e ROI só sobre recebido, custo real e gasto real
- Demonstrativo sempre rotulado DEMO e fora dos números reais
- Pedido duplicado nunca vira venda repetida

## Ordem de construção
1. Fundação: estrutura, regras de dinheiro testadas, tela inicial
2. Pedidos e pagamentos com deduplicação por ID externo
3. Portaria ligada na plataforma própria, mesmos testes de Logzz, PAYT e Skale
4. Dashboard e Sala de Comando com números reais
5. CRM, etiquetas e WhatsApp
6. Tráfego com Meta conectada
7. Login, planos e cobrança
8. Deploy no domínio próprio e virada só depois de paridade conferida

## O que precisa do Lucca
- Domínio apontado para a Cloudflare (issue #3)
- Meta conectada (issue #1)
- Produto com custo (issue #2)
- WhatsApp via Telnyx Paid (issue #4)
