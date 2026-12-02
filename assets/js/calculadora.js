// Calculadora de estimativa (piso elevado em grade de placas quadradas). Premissas na própria página.
// Medidas: placas = colunas × linhas; pedestais = (colunas + 1) × (linhas + 1). Só a área: 1 pedestal por placa + 15% de borda.
// O resultado vira mensagem para o WhatsApp (ou só o aviso, em modo de demonstração).
// HTML: <form id="calc"> com modo (dim|area), comp, larg, area, andares, altura; saídas #c-area, #c-placas, #c-ped, #c-resumo, #c-erro, #c-enviar.
(function () {
  'use strict';
  var form = document.getElementById('calc');
  if (!form) return;
  var placa = parseFloat(form.dataset.placa || '0.6');
  var wa = form.dataset.whatsapp || '';
  var empresa = form.dataset.empresa || 'a empresa';
  var $ = function (id) { return document.getElementById(id); };
  var fmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
  var usou = false;
  function num(v) { var n = parseFloat(String(v || '').replace(/\./g, '').replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; }
  function falha(t) {
    $('c-erro').textContent = t; $('c-erro').hidden = false;
    ['c-area', 'c-placas', 'c-ped'].forEach(function (i) { $(i).textContent = '0'; });
    $('c-resumo').textContent = ''; $('c-enviar').setAttribute('aria-disabled', 'true');
  }
  function calcula() {
    var f = form.elements, modo = f.modo.value;
    form.querySelectorAll('[data-modo]').forEach(function (el) { el.hidden = el.dataset.modo !== modo; });
    var andares = Math.max(1, Math.round(num(f.andares.value) || 1));
    var alt = f.altura ? parseInt(f.altura.value, 10) : 0;
    if (f.altura && form.querySelector('output')) form.querySelector('output').textContent = alt + ' cm';
    var area = 0, placas = 0, ped = 0, desc = '';
    if (modo === 'dim') {
      var c = num(f.comp.value), l = num(f.larg.value);
      if (!c || !l) return falha('Informe o comprimento e a largura em metros.');
      var nc = Math.ceil(c / placa), nl = Math.ceil(l / placa);
      area = c * l * andares; placas = nc * nl * andares; ped = (nc + 1) * (nl + 1) * andares;
      desc = fmt.format(c) + ' × ' + fmt.format(l) + ' m por andar';
    } else {
      var a = num(f.area.value);
      if (!a) return falha('Informe a área em metros quadrados.');
      area = a * andares; placas = Math.ceil(a / (placa * placa)) * andares; ped = Math.ceil(placas * 1.15);
      desc = fmt.format(a) + ' m² por andar';
    }
    $('c-erro').hidden = true;
    $('c-area').textContent = fmt.format(area) + ' m²';
    $('c-placas').textContent = fmt.format(placas);
    $('c-ped').textContent = fmt.format(ped);
    $('c-resumo').textContent = desc + ', ' + andares + (andares > 1 ? ' andares' : ' andar') + (alt ? ', piso a ' + alt + ' cm' : '') + '.';
    var msg = ['Olá! Vim pelo site da ' + empresa + ' e fiz uma estimativa na calculadora.', '',
      '*Obra:* ' + $('c-resumo').textContent, '*Área:* ' + $('c-area').textContent,
      '*Placas, estimativa:* ' + $('c-placas').textContent, '*Pedestais, estimativa:* ' + $('c-ped').textContent, '',
      'Podem confirmar e me passar um orçamento?'];
    var b = $('c-enviar');
    if (wa) b.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(msg.join('\n'));
    b.removeAttribute('aria-disabled');
  }
  form.addEventListener('input', function () {
    calcula();
    if (!usou) { usou = true; (window.dataLayer = window.dataLayer || []).push({ event: 'calculator_use', page_path: location.pathname }); }
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('c-enviar').addEventListener('click', function (e) { if ($('c-enviar').getAttribute('aria-disabled') === 'true') e.preventDefault(); });
  calcula();
})();
