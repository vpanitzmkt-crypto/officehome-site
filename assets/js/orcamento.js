// Formulário de orçamento: confere os campos, monta o pedido e abre o WhatsApp da Office Home já preenchido.
// Também avisa o GTM (dataLayer: form_submit) e manda o pedido ao webhook do Make pela captura.js (window.Lead), com as UTMs.
(function () {
  'use strict';
  var f = document.getElementById('form-orc');
  if (!f) return;
  var num = f.dataset.whatsapp;
  var erro = document.getElementById('form-erro');
  var ok = document.getElementById('form-ok');
  var okLink = document.getElementById('form-ok-link');
  var tel = f.elements.whatsapp;

  // máscara do telefone: (11) 91234-5678
  tel.addEventListener('input', function () {
    var d = tel.value.replace(/\D/g, '').slice(0, 11);
    var r = d;
    if (d.length > 2) r = '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length > 6) r = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(-4);
    tel.value = r;
  });
  [].forEach.call(f.querySelectorAll('[required]'), function (el) {
    el.addEventListener('input', function () { el.classList.remove('invalido'); el.removeAttribute('aria-invalid'); });
  });

  // origem da visita (utm) para a equipe saber de onde veio o pedido
  var q = new URLSearchParams(location.search);
  var origem = q.get('utm_source') ? [q.get('utm_source'), q.get('utm_medium'), q.get('utm_campaign')].filter(Boolean).join(' / ') : '';

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var faltam = [];
    var primeiro = null;
    [].forEach.call(f.querySelectorAll('[required]'), function (el) {
      var vazio = !el.value.trim() || (el === tel && el.value.replace(/\D/g, '').length < 10) || (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()));
      el.classList.toggle('invalido', vazio);
      if (vazio) { el.setAttribute('aria-invalid', 'true'); faltam.push(f.querySelector('label[for="' + el.id + '"]').textContent.replace(' *', '')); primeiro = primeiro || el; }
      else el.removeAttribute('aria-invalid');
    });
    if (faltam.length) {
      erro.textContent = 'Preencha: ' + faltam.join(', ') + '.';
      erro.hidden = false; ok.hidden = true; primeiro.focus();
      return;
    }
    erro.hidden = true;
    var v = function (n) { return f.elements[n].value.trim(); };
    var linhas = ['Olá! Quero um orçamento de piso elevado.', '',
      'Nome: ' + v('nome')];
    if (v('empresa')) linhas.push('Empresa: ' + v('empresa'));
    linhas.push('Perfil: ' + v('perfil'), 'Cidade da obra: ' + v('cidade'));
    if (v('area')) linhas.push('Área aproximada: ' + v('area') + ' m²');
    linhas.push('WhatsApp: ' + v('whatsapp'), 'E-mail: ' + v('email'));
    if (v('mensagem')) linhas.push('Sobre a obra: ' + v('mensagem'));
    if (origem) linhas.push('', 'Origem: ' + origem);
    var url = 'https://wa.me/' + num + '?text=' + encodeURIComponent(linhas.join('\n'));
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'form_submit', form_id: 'orcamento', perfil: v('perfil'), cidade: v('cidade'), page_path: location.pathname });
    if (window.Lead) window.Lead.enviar({ origem_clique: 'formulario_orcamento', nome: v('nome'), telefone: v('whatsapp'), email: v('email'), empresa_cliente: v('empresa'), cidade: v('cidade'), mensagem: linhas.join('\n') });
    okLink.href = url; ok.hidden = false;
    var w = window.open(url, '_blank');
    if (w) w.opener = null; else location.href = url;
  });
})();
