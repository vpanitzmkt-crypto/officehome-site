// Galeria das obras: abre foto ou vídeo em tela cheia, com setas, teclado e toque.
(function () {
  'use strict';
  var itens = [].slice.call(document.querySelectorAll('.galeria .g-item'));
  if (!itens.length) return;
  var box = document.createElement('div');
  box.className = 'lb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Foto da obra');
  box.innerHTML = '<button class="lb-x" type="button" aria-label="Fechar">&times;</button><button class="lb-ant" type="button" aria-label="Anterior">&#8249;</button><div class="lb-palco"></div><button class="lb-prox" type="button" aria-label="Próxima">&#8250;</button><div class="lb-cont"></div>';
  document.body.appendChild(box);
  var palco = box.querySelector('.lb-palco'), cont = box.querySelector('.lb-cont');
  var grupo = [], i = 0, volta = null;
  function mostra() {
    var a = grupo[i];
    palco.innerHTML = '';
    if (a.hasAttribute('data-video')) {
      var v = document.createElement('video');
      v.src = a.getAttribute('href'); v.controls = true; v.autoplay = true; v.muted = true; v.playsInline = true;
      palco.appendChild(v);
    } else {
      var im = document.createElement('img');
      im.src = a.getAttribute('href'); im.alt = a.querySelector('img').alt;
      palco.appendChild(im);
    }
    cont.textContent = (i + 1) + ' / ' + grupo.length;
    box.classList.toggle('so-um', grupo.length < 2);
  }
  function abre(a) {
    grupo = [].slice.call(a.closest('.galeria').querySelectorAll('.g-item'));
    i = grupo.indexOf(a); volta = a;
    mostra(); box.classList.add('on'); document.documentElement.classList.add('lb-aberto');
    box.querySelector('.lb-x').focus();
  }
  function fecha() { box.classList.remove('on'); palco.innerHTML = ''; document.documentElement.classList.remove('lb-aberto'); if (volta) volta.focus(); }
  function anda(d) { i = (i + d + grupo.length) % grupo.length; mostra(); }
  itens.forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); abre(a); }); });
  box.querySelector('.lb-x').addEventListener('click', fecha);
  box.querySelector('.lb-ant').addEventListener('click', function () { anda(-1); });
  box.querySelector('.lb-prox').addEventListener('click', function () { anda(1); });
  box.addEventListener('click', function (e) { if (e.target === box || e.target === palco) fecha(); });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('on')) return;
    if (e.key === 'Escape') fecha(); else if (e.key === 'ArrowLeft') anda(-1); else if (e.key === 'ArrowRight') anda(1);
  });
  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) anda(dx < 0 ? 1 : -1); x0 = null; });
})();
