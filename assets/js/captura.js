(function () {
  'use strict';
  var WEBHOOK = 'https://hook.us1.make.celonis.com/vcs9n87xr931166nc55uqcrbb6nch37b'; // colar aqui a URL do webhook do Make (ex.: https://hook.us2.make.com/xxxx)
  var FONTE = 'Office Home';
  var PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid'];
  var K_ORIGEM = 'oh_origem', K_CONTATO = 'oh_contato', VALIDADE = 90 * 864e5;
  var demo = document.documentElement.hasAttribute('data-demo');
  window.dataLayer = window.dataLayer || [];




  function ler(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado */ } }
  function digitos(t) { return String(t || '').replace(/\D/g, ''); }
  function mascara(t) {
    var d = digitos(t).slice(0, 11);
    if (d.length > 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
    if (d.length > 2) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    return d;
  }
  function emailOk(t) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(t || '').trim()); }




  // ---------- origem da visita: chegada com campanha sobrescreve; sem campanha, guarda só a primeira entrada
  (function () {
    var q = new URLSearchParams(location.search), o = {}, tem = false;
    PARAMS.forEach(function (p) { var v = q.get(p); if (v) { o[p] = v.slice(0, 200); tem = true; } });
    var salvo = ler(K_ORIGEM);
    var externo = document.referrer && document.referrer.indexOf(location.host) === -1 ? document.referrer : '';
    if (tem || !salvo || Date.now() - (salvo.ts || 0) > VALIDADE) {
      o.landing_page = location.origin + location.pathname;
      o.referrer = externo;
      o.ts = Date.now();
      gravar(K_ORIGEM, o);
    }
  })();




  function origem() {
    var s = ler(K_ORIGEM) || {}, o = {};
    PARAMS.forEach(function (p) { o[p] = s[p] || ''; });
    o.landing_page = s.landing_page || '';
    o.referrer = s.referrer || '';
    return o;
  }




  // ---------- envio: sempre as mesmas colunas, na mesma ordem, para a planilha
  function enviar(d) {
    var agora = new Date(), o = origem();
    var tel = digitos(d.telefone);
    var reg = {
      data_hora: agora.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }),
      fonte: FONTE,
      origem_clique: d.origem_clique || '',
      nome: (d.nome || '').trim(),
      empresa: (d.empresa || d.empresa_cliente || '').trim(),
      perfil: (d.perfil || '').trim(),
      cidade_da_obra: (d.cidade || '').trim(),
      area_aproximada: (d.area || '').trim(),
      whatsapp: d.whatsapp || d.telefone || '',
      email: (d.email || '').trim(),
      sobre_a_obra: d.mensagem || '',
      telefone: d.telefone || d.whatsapp || '',
      empresa_cliente: (d.empresa || d.empresa_cliente || '').trim(),
      cidade: (d.cidade || '').trim(),
      mensagem: d.mensagem || '',
      pagina: location.origin + location.pathname
    };
    Object.keys(o).forEach(function (k) { reg[k] = o[k]; });
    var locale = (navigator.language || '').split('-');
    reg.Pais_do_usuario = locale[1] || '';
    reg.Regiao_do_usuario = '';
    reg.Cidade_do_usuario = '';
    reg.UTM_Source = o.utm_source || '';
    reg.UTM_Medium = o.utm_medium || '';
    reg.UTM_Campaign = o.utm_campaign || '';
    reg.UTM_Id = o.utm_id || '';
    reg.UTM_Term = o.utm_term || '';
    reg.UTM_Content = o.utm_content || '';
    reg.IP_do_usuario = d.IP_do_usuario || '';
    reg.Data_da_conversao = agora.toISOString();
    reg.Dispositivo = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop';
    reg.Referral_Source = document.referrer || '';
    reg.URL = location.href;
    reg.Id_da_pagina = d.Id_da_pagina || location.pathname;
    reg.Id_do_formulario = d.Id_do_formulario || d.form_id || d.origem_clique || '';
    reg.data_iso = agora.toISOString();




    gravar(K_CONTATO, { nome: reg.nome, telefone: reg.telefone, email: reg.email });
    window.dataLayer.push({
      event: 'generate_lead', form_id: reg.origem_clique, fonte: FONTE, page_path: location.pathname,
      user_data: { email: reg.email || undefined, phone_number: tel ? '+55' + tel : undefined }
    });
    if (!WEBHOOK || demo) { if (window.console) console.info('[captura] webhook não configurado; contato não enviado', reg); return false; }
    var corpo = new URLSearchParams();
    Object.keys(reg).forEach(function (k) { corpo.append(k, reg[k]); });
    try { fetch(WEBHOOK, { method: 'POST', body: corpo, mode: 'no-cors', keepalive: true }); return true; } catch (e) { return false; }
  }




  window.Lead = { enviar: enviar, origem: origem, fonte: FONTE, mascara: mascara, emailOk: emailOk, contato: function () { return ler(K_CONTATO) || {}; } };




  // ---------- pop-up antes do WhatsApp
  var cap = null, destino = '', clique = '', voltaFoco = null;




  function monta() {
    cap = document.createElement('div');
    cap.className = 'cap';
    cap.hidden = true;
    cap.innerHTML =
      '<div class="cap-caixa" role="dialog" aria-modal="true" aria-labelledby="cap-titulo">' +
      '<button type="button" class="cap-x" aria-label="Fechar">&times;</button>' +
      '<span class="eyebrow">Orçamento pelo WhatsApp</span>' +
      '<h3 id="cap-titulo" tabindex="-1">Antes de abrir o WhatsApp, deixe seu contato.</h3>' +
      '<p class="cap-sub">Assim a equipe da Office Home retorna o seu pedido, mesmo se a conversa não começar.</p>' +
      '<form novalidate>' +
      '<label for="cap-nome">Nome *</label><input id="cap-nome" name="nome" autocomplete="name" autocapitalize="words" required placeholder="Seu nome">' +
      '<label for="cap-tel">WhatsApp *</label><input id="cap-tel" name="telefone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="(00) 00000-0000">' +
      '<label for="cap-email">E-mail *</label><input id="cap-email" name="email" type="email" inputmode="email" autocomplete="email" required placeholder="voce@empresa.com.br">' +
      '<input class="cap-hp" name="site" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<p class="form-erro" role="alert" hidden></p>' +
      '<button class="btn btn-cheio" type="submit">Continuar no WhatsApp</button>' +
      '<p class="cap-nota">Usamos seus dados só para responder ao seu pedido.</p>' +
      '</form></div>';
    document.body.appendChild(cap);
    var f = cap.querySelector('form'), tel = f.elements.telefone;
    tel.addEventListener('input', function () { tel.value = mascara(tel.value); });
    [].forEach.call(f.querySelectorAll('[required]'), function (el) {
      el.addEventListener('input', function () { el.classList.remove('invalido'); el.removeAttribute('aria-invalid'); });
    });
    cap.addEventListener('click', function (e) { if (e.target === cap || e.target.closest('.cap-x')) fecha(); });
    cap.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') return fecha();
      if (e.key !== 'Tab') return;
      var foc = cap.querySelectorAll('button, input:not(.cap-hp)'), a = foc[0], z = foc[foc.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
    f.addEventListener('submit', conclui);
  }




  function abre(href, origemClique) {
    if (!cap) monta();
    destino = href; clique = origemClique;
    voltaFoco = document.activeElement;
    var f = cap.querySelector('form'), c = window.Lead.contato();
    f.elements.nome.value = c.nome || '';
    f.elements.telefone.value = c.telefone || '';
    f.elements.email.value = c.email || '';
    cap.querySelector('.form-erro').hidden = true;
    cap.hidden = false;
    document.documentElement.classList.add('cap-aberto');
    window.dataLayer.push({ event: 'lead_popup_open', origem_clique: clique, page_path: location.pathname });
    (f.elements.nome.value ? cap.querySelector('#cap-titulo') : f.elements.nome).focus();
  }




  function fecha() {
    if (!cap || cap.hidden) return;
    cap.hidden = true;
    document.documentElement.classList.remove('cap-aberto');
    if (voltaFoco && voltaFoco.focus) voltaFoco.focus();
  }




  function conclui(e) {
    e.preventDefault();
    var f = e.target, el = f.elements, falta = [];
    var regras = [[el.nome, el.nome.value.trim().length > 1, 'nome'], [el.telefone, digitos(el.telefone.value).length >= 10, 'WhatsApp com DDD'], [el.email, emailOk(el.email.value), 'e-mail válido']];
    regras.forEach(function (r) {
      r[0].classList.toggle('invalido', !r[1]);
      if (!r[1]) { r[0].setAttribute('aria-invalid', 'true'); falta.push(r[2]); } else r[0].removeAttribute('aria-invalid');
    });
    var erro = f.querySelector('.form-erro');
    if (falta.length) { erro.textContent = 'Preencha: ' + falta.join(', ') + '.'; erro.hidden = false; f.querySelector('.invalido').focus(); return; }
    erro.hidden = true;




    var url = new URL(destino, location.href);
    var texto = url.searchParams.get('text') || ('Olá! Vim pelo site da ' + FONTE + ' e quero um orçamento de piso elevado.');
    if (!el.site.value) {
      enviar({ origem_clique: clique, nome: el.nome.value, telefone: el.telefone.value, email: el.email.value, mensagem: texto });
    }
    // encodeURIComponent (espaço como %20): o WhatsApp nem sempre lê o "+" do URLSearchParams como espaço
    var final = url.origin + url.pathname + '?text=' + encodeURIComponent(texto + '\n\n*Nome:* ' + el.nome.value.trim() + '\n*E-mail:* ' + el.email.value.trim());
    fecha();
    var w = window.open(final, '_blank');
    if (w) w.opener = null; else location.href = final;
  }




  // todo link de WhatsApp passa pelo pop-up (sem JS, o link abre o WhatsApp direto)
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-whatsapp]');
    if (!a || demo) return;
    if (a.getAttribute('aria-disabled') === 'true') return; // calculadora sem medida: a própria calculadora barra
    var href = a.getAttribute('href') || '';
    if (href.indexOf('wa.me') === -1) return;
    e.preventDefault();
    abre(a.href, a.dataset.cta || 'whatsapp');
  });
})();
