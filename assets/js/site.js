// Comportamento geral, sem dependências: menu do celular, submenu, eventos de clique (dataLayer, para o GTM)
// e o WhatsApp. Em modo de demonstração (<html data-demo>), WhatsApp e formulário só mostram o aviso.
(function () {
  'use strict';
  var raiz = document.documentElement;
  var demo = raiz.hasAttribute('data-demo');
  window.dataLayer = window.dataLayer || [];

  // menu do celular
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('menu');
  function fecha() { if (!btn) return; btn.setAttribute('aria-expanded', 'false'); nav.classList.remove('aberto'); raiz.classList.remove('menu-aberto'); }
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var abre = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(abre));
      nav.classList.toggle('aberto', abre);
      raiz.classList.toggle('menu-aberto', abre);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('aberto')) { fecha(); btn.focus(); } });
    window.matchMedia('(min-width: 1021px)').addEventListener('change', fecha);
  }

  // submenu (clique e teclado; o hover fica no CSS)
  document.querySelectorAll('.sub-btn').forEach(function (b) {
    var li = b.closest('.drop');
    b.addEventListener('click', function () {
      var abre = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(abre));
      li.classList.toggle('aberto', abre);
    });
    document.addEventListener('click', function (e) {
      if (!li.contains(e.target) && li.classList.contains('aberto')) { li.classList.remove('aberto'); b.setAttribute('aria-expanded', 'false'); }
    });
  });

  // aviso de demonstração
  var aviso = document.getElementById('aviso-demo');
  function avisa() {
    if (!aviso) return;
    aviso.classList.add('on');
    clearTimeout(aviso._t);
    aviso._t = setTimeout(function () { aviso.classList.remove('on'); }, 3400);
  }
  // WhatsApp da Office Home: (11) 93488-4999
  var WA = 'https://wa.me/5511934884999?text=' + encodeURIComponent('Olá! Vim pelo site da Office Home e quero um orçamento de piso elevado.');
  document.querySelectorAll('[data-whatsapp]').forEach(function (el) {
    if (!demo && el.getAttribute('href') === '#') { el.href = WA; el.target = '_blank'; el.rel = 'noopener'; }
    el.addEventListener('click', function (e) { if (demo) { e.preventDefault(); avisa(); } });
  });

  // eventos de clique em chamada (dataLayer)
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-cta]');
    if (!a) return;
    window.dataLayer.push({ event: a.hasAttribute('data-whatsapp') ? 'whatsapp_click' : 'cta_click', cta_id: a.dataset.cta, page_path: location.pathname });
  });
})();
