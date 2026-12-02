// Montagem por rolagem (GSAP + ScrollTrigger): as partes do desenho entram na ordem real em que o produto
// ou a obra se monta, e o passo da lista acende junto. No computador a seção fica presa (pin) enquanto monta;
// no celular, monta ao passar. Sem JS ou com menos movimento: o desenho aparece pronto e a lista inteira.
// HTML: <section class="montagem" data-ordem="a,b,c"> com <g class="parte" data-parte="a"> e <li class="mont-item" data-passo="a">.
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var sec = document.querySelector('.montagem');
  if (!sec) return;
  var ordem = (sec.dataset.ordem || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  var partes = ordem.map(function (k) { return sec.querySelector('.parte[data-parte="' + k + '"]'); });
  var itens = ordem.map(function (k) { return sec.querySelector('.mont-item[data-passo="' + k + '"]'); });
  if (!ordem.length || partes.some(function (p) { return !p; })) return;
  var topo = parseInt(sec.dataset.topo || '76', 10);

  function marca(i) {
    partes.forEach(function (p, k) { p.classList.toggle('on', k === i); });
    itens.forEach(function (it, k) { if (it) it.classList.toggle('on', i < 0 || k <= i); });
  }
  function monta(op) {
    var tl = gsap.timeline({
      defaults: { ease: 'power2.out', duration: 1 },
      scrollTrigger: Object.assign({
        trigger: op.pin ? sec : sec.querySelector('.mont-palco'),
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: function (s) {
          if (s.progress >= 0.995) return marca(-1);
          marca(Math.min(ordem.length - 1, Math.floor(s.progress * ordem.length * 0.999)));
        },
        onLeaveBack: function () { marca(0); }
      }, op.st)
    });
    partes.forEach(function (p, k) { tl.from(p, { y: -120 - k * 14, opacity: 0 }, k); });
    return tl;
  }
  var mm = gsap.matchMedia();
  mm.add('(min-width: 1021px) and (prefers-reduced-motion: no-preference)', function () {
    sec.classList.add('rolando');
    marca(0);
    monta({ pin: true, st: { start: 'top ' + topo + 'px', end: '+=' + (ordem.length * 320), pin: true, anticipatePin: 1 } });
    return function () { sec.classList.remove('rolando'); marca(-1); };
  });
  mm.add('(max-width: 1020px) and (prefers-reduced-motion: no-preference)', function () {
    monta({ pin: false, st: { start: 'top 85%', end: 'bottom 55%' } });
    return function () { marca(-1); };
  });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
