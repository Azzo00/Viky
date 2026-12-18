/* ============================================================
   TEMA SPONGEBOB — migliorie leggere (nessuna dipendenza)
   Uso: <script src="tema-spongebob/js/tema-spongebob.js" defer></script>
   (dalle pagine in games/: src="../tema-spongebob/js/tema-spongebob.js")

   Cosa fa da solo:
   - bolle che salgono sullo sfondo (disattivabili con
     <body data-sb-bolle="no">, numero con data-sb-bolle="24")
   - comparsa dolce degli elementi con data-sb-reveal
   - coriandoli + bolle celebrative sui pulsanti con
     data-sb-festeggia (es. il pulsante "Festeggia!")
   API manuale: SBTema.festeggia(), SBTema.toast("testo"),
   SBTema.bolle(20)
   Niente Firebase, niente audio, niente modifiche alla logica
   esistente: si limita ad aggiungere elementi decorativi.
   ============================================================ */
(function () {
  'use strict';
  var riduciMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function creaBolle(quante) {
    if (riduciMovimento) return;
    var contenitore = document.querySelector('.sb-bolle');
    if (!contenitore) {
      contenitore = document.createElement('div');
      contenitore.className = 'sb-bolle';
      contenitore.setAttribute('aria-hidden', 'true');
      document.body.appendChild(contenitore);
    }
    for (var i = 0; i < quante; i++) {
      var b = document.createElement('span');
      b.className = 'sb-bolla';
      var dim = 8 + Math.random() * 30;
      b.style.width = dim + 'px';
      b.style.height = dim + 'px';
      b.style.left = (Math.random() * 100) + 'vw';
      b.style.animationDuration = (11 + Math.random() * 14) + 's';
      b.style.animationDelay = (-Math.random() * 20) + 's';
      contenitore.appendChild(b);
    }
  }

  var COLORI = ['#ffd93b', '#ff7fb5', '#7fd8f2', '#58b368', '#ff6b81', '#ffffff'];

  function festeggia(quanti) {
    quanti = quanti || 90;
    if (riduciMovimento) quanti = Math.min(quanti, 18);
    for (var i = 0; i < quanti; i++) {
      var c = document.createElement('span');
      var tondo = Math.random() < 0.45; /* metà coriandoli, metà bolle */
      c.className = 'sb-coriandolo';
      var dim = 7 + Math.random() * 10;
      c.style.width = dim + 'px';
      c.style.height = (tondo ? dim : dim * 0.45) + 'px';
      c.style.left = (Math.random() * 100) + 'vw';
      c.style.borderRadius = tondo ? '50%' : '3px';
      c.style.background = tondo
        ? 'radial-gradient(circle at 32% 30%,rgba(255,255,255,.95),rgba(127,216,242,.35))'
        : COLORI[Math.floor(Math.random() * COLORI.length)];
      c.style.animationDuration = (2.4 + Math.random() * 2.2) + 's';
      c.style.animationDelay = (Math.random() * 0.5) + 's';
      document.body.appendChild(c);
      (function (el) { setTimeout(function () { el.remove(); }, 5600); })(c);
    }
  }

  var toastEl = null, toastTimer = null;
  function toast(testo) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'sb-toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = testo;
    requestAnimationFrame(function () { toastEl.classList.add('sb-visibile'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('sb-visibile'); }, 3200);
  }

  function attivaReveal() {
    var elementi = document.querySelectorAll('[data-sb-reveal]');
    if (!elementi.length) return;
    if (riduciMovimento || !('IntersectionObserver' in window)) {
      elementi.forEach(function (el) { el.classList.add('sb-dentro'); });
      return;
    }
    var oss = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) {
        if (v.isIntersecting) { v.target.classList.add('sb-dentro'); oss.unobserve(v.target); }
      });
    }, { threshold: 0.12 });
    elementi.forEach(function (el) { oss.observe(el); });
  }

  function avvia() {
    var impostazione = document.body.getAttribute('data-sb-bolle');
    if (impostazione !== 'no') {
      var n = parseInt(impostazione, 10);
      creaBolle(isNaN(n) ? 18 : n);
    }
    attivaReveal();
    document.querySelectorAll('[data-sb-festeggia]').forEach(function (el) {
      el.addEventListener('click', function () { festeggia(); });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', avvia);
  } else {
    avvia();
  }

  window.SBTema = { bolle: creaBolle, festeggia: festeggia, toast: toast };
})();
