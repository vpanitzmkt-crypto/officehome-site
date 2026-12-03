# Site da Office Home

Site da Office Home (instalação de piso elevado), contratado pela cliente no Plano de Evolução Digital (27/11/2026). Pré-visualização: https://officehome-preview.vercel.app

HTML, CSS e JS, sem framework. Páginas: Início (`index.html`), Sobre, Soluções, Como trabalhamos, Obras, Calculadora e Orçamento.

## O que falta para publicar

- Publicar no domínio atual, officehome.com.br. O acesso ao domínio e à hospedagem é pedido à diretora.
- ~~Ativar o formulário de orçamento e o WhatsApp~~: feito em 03/12/2026. WhatsApp (11) 93488-4999; o formulário abre o pedido preenchido no WhatsApp (`assets/js/orcamento.js`) e manda `form_submit` ao dataLayer. Para receber também por e-mail, falta um serviço de formulário (ex.: Formspree) com conta da Office Home.
- Fotos reais das obras: entraram em 03/12/2026 (`assets/obras`). Ainda ficam fotos de banco no topo da home e em algumas páginas internas.
- Validar com a diretora os textos que entraram como proposta: missão, valores e os textos das páginas.
- Montar o rastreio com o gestor de mídia paga: o código da campanha nos links, e cada formulário e cada clique no WhatsApp contando como resultado. Os anúncios só ligam depois disso.

## Para onde vão os anúncios

- Google: Soluções e Calculadora.
- Meta: Obras e Orçamento.

## Cuidados

- Nada de credencial no repositório: `.env*` e `.vercel/` ficam fora (`.gitignore`).
- O site da Famaplás é outro projeto, e o código dele está com o gestor que fez o exemplo.
