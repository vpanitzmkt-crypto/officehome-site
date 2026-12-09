# Site da Office Home

Site da Office Home (instalação de piso elevado), contratado pela cliente no Plano de Evolução Digital (27/11/2026). Pré-visualização: https://officehome-preview.vercel.app

HTML, CSS e JS, sem framework. Páginas: Início (`index.html`), Sobre, Soluções, Como trabalhamos, Obras, Calculadora e Orçamento.

## O que falta para publicar

- Publicar no domínio atual, officehome.com.br. O acesso ao domínio e à hospedagem é pedido à diretora.
- ~~Ativar o formulário de orçamento e o WhatsApp~~: feito em 03/12/2026. WhatsApp (11) 93488-4999; o formulário abre o pedido preenchido no WhatsApp (`assets/js/orcamento.js`) e manda `form_submit` ao dataLayer. Desde 09/12/2026, o pedido também vai à planilha pelo webhook (ver "Captura de leads").
- Colar a URL do webhook do Make em `assets/js/captura.js` (constante `WEBHOOK`). Sem ela, os contatos não vão para a planilha; o WhatsApp abre do mesmo jeito.
- Fotos reais das obras: entraram em 03/12/2026 (`assets/obras`). Ainda ficam fotos de banco no topo da home e em algumas páginas internas.
- Validar com a diretora os textos que entraram como proposta: missão, valores e os textos das páginas.
- Montar o rastreio com o gestor de mídia paga: o código da campanha nos links e o evento `generate_lead` (dataLayer) contando como resultado. Os anúncios só ligam depois disso.

## Captura de leads (09/12/2026)

Pedido da coordenação na reunião de 09/12/2026: nenhum contato vai ao WhatsApp sem antes deixar os dados.

- **Onde:** todo link de WhatsApp (botão flutuante, topo, rodapé, faixas, perguntas frequentes) e o "Enviar para orçamento" da calculadora abrem um pop-up (`assets/js/captura.js`, estilo no fim de `assets/estilo.css`). O formulário de orçamento (`assets/js/orcamento.js`) ganhou o campo de e-mail e manda pelo mesmo caminho.
- **O que pede:** nome, WhatsApp e e-mail, todos obrigatórios. Depois abre o WhatsApp com a mesma mensagem de antes, mais o nome e o e-mail. O contato fica lembrado no navegador, e o pop-up já vem preenchido na segunda vez.
- **Para onde vai:** o webhook do Make (POST `application/x-www-form-urlencoded`), que grava na planilha do comercial e na planilha de backup do time. Colunas, sempre nesta ordem: `data_hora`, `fonte` (Office Home), `origem_clique`, `nome`, `telefone`, `email`, `empresa_cliente`, `cidade`, `mensagem`, `pagina`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `gclid`, `gbraid`, `wbraid`, `fbclid`, `landing_page`, `referrer`, `data_iso`.
- **UTMs:** guardadas no navegador na chegada com campanha, por 90 dias, e enviadas mesmo se o contato acontecer em outra página.
- **dataLayer:** `generate_lead` com `user_data` (e-mail e telefone +55), para as conversões otimizadas do Google e da Meta. O site da Famaplás manda as mesmas colunas, com `fonte` = Famaplás.

## Para onde vão os anúncios

- Google: Soluções e Calculadora.
- Meta: Obras e Orçamento.

## Cuidados

- Nada de credencial no repositório: `.env*` e `.vercel/` ficam fora (`.gitignore`).
- O site da Famaplás é outro projeto, no repositório `famaplas-site`.
