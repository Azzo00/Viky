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
    /* Bolle, stelle marine e meduse che salgono dal fondo.
       Solo decorative: pointer-events none da CSS, mai blocchi. */
    var salita = riduciMovimento ? 8 : 34;
    var base = baseTema();
    for (var j = 0; j < salita; j++) {
      var tipo = j % 9 === 0 ? 'medusa' : (j % 3 === 0 ? 'stella' : 'bolla');
      var el;
      if (tipo === 'medusa') {
        el = document.createElement('img');
        el.src = base + 'img/decorazioni/medusa.svg';
        el.alt = '';
        el.setAttribute('aria-hidden', 'true');
      } else {
        el = document.createElement('span');
        if (tipo === 'stella') el.textContent = '★';
      }
      el.className = 'sb-festa sb-festa--' + tipo;
      var d = tipo === 'medusa' ? 44 + Math.random() * 34
        : tipo === 'stella' ? 20 + Math.random() * 22
        : 12 + Math.random() * 30;
      el.style.width = d + 'px';
      el.style.height = d + 'px';
      if (tipo === 'stella') el.style.fontSize = d + 'px';
      el.style.left = (Math.random() * 96) + 'vw';
      el.style.animationDuration = (3.6 + Math.random() * 3.2) + 's';
      el.style.animationDelay = (Math.random() * 0.9) + 's';
      document.body.appendChild(el);
      (function (nodo) { setTimeout(function () { nodo.remove(); }, 8200); })(el);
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


  /* Personaggio "padrone di casa" nell'intestazione di legno dei giochi:
     rotazione SpongeBob/Patrick/Gary laureati + decorazione tematica.
     Solo decorativo, dentro i bordi, mai sopra titolo o pulsante audio. */
  var HOST = {
    'slot.html': ['spongebob-laureato.webp', 'logo-granchio.svg', 'SpongeBob con il tocco da laureato'],
    'grafici.html': ['gary.webp', 'pergamena.svg', 'Gary'],
    'paese.html': ['patrick-laureato.webp', 'conchiglia.svg', 'Patrick con il tocco da laureato'],
    'asta.html': ['spongebob-laureato.webp', 'logo-granchio.svg', 'SpongeBob con il tocco da laureato'],
    'asta-giocatori.html': ['spongebob-laureato.webp', 'logo-granchio.svg', 'SpongeBob con il tocco da laureato'],
    'asta-victoria.html': ['patrick-laureato.webp', 'rana.svg', 'Patrick con il tocco da laureato'],
    'asta-proiettore.html': ['spongebob-laureato.webp', 'logo-granchio.svg', 'SpongeBob con il tocco da laureato'],
    'roulette.html': ['patrick-laureato.webp', 'medusa.svg', 'Patrick con il tocco da laureato'],
    'avanti.html': ['spongebob-laureato.webp', 'tocco-laureato.svg', 'SpongeBob con il tocco da laureato'],
    'taboo.html': ['gary.webp', 'conchiglia.svg', 'Gary'],
    'taboo-proiettore.html': ['gary.webp', 'conchiglia.svg', 'Gary'],
    'dado.html': ['patrick-laureato.webp', 'corallo.svg', 'Patrick con il tocco da laureato'],
    'verdetto.html': ['gary.webp', 'timone.svg', 'Gary'],
    'verdetto-giocatori.html': ['gary.webp', 'timone.svg', 'Gary'],
    'verdetto-victoria.html': ['patrick-laureato.webp', 'rana.svg', 'Patrick con il tocco da laureato'],
    'verdetto-proiettore.html': ['gary.webp', 'timone.svg', 'Gary'],
    'chi-lha-detto.html': ['spongebob-laureato.webp', 'pergamena.svg', 'SpongeBob con il tocco da laureato'],
    'chi-lha-detto-voto.html': ['spongebob-laureato.webp', 'pergamena.svg', 'SpongeBob con il tocco da laureato'],
    'quiz.html': ['patrick-laureato.webp', 'fiore-nuvola.svg', 'Patrick con il tocco da laureato'],
    'quiz-buzzer.html': ['patrick-laureato.webp', 'fiore-nuvola.svg', 'Patrick con il tocco da laureato'],
    'sfida.html': ['spongebob-laureato.webp', 'medusa.svg', 'SpongeBob con il tocco da laureato'],
    'classifica.html': ['gary.webp', 'badge-stella.svg', 'Gary'],
    'foto.html': ['patrick-laureato.webp', 'casa-ananas.svg', 'Patrick con il tocco da laureato'],
    'bacheca.html': ['gary.webp', 'conchiglia.svg', 'Gary'],
    'premi.html': ['spongebob-laureato.webp', 'badge-stella.svg', 'SpongeBob con il tocco da laureato'],
    'premi-voto.html': ['spongebob-laureato.webp', 'badge-stella.svg', 'SpongeBob con il tocco da laureato'],
    'dedica.html': ['patrick-laureato.webp', 'corallo.svg', 'Patrick con il tocco da laureato'],
    'copertina.html': ['spongebob-laureato.webp', 'rana.svg', 'SpongeBob con il tocco da laureato'],
    'regia.html': ['gary.webp', 'timone.svg', 'Gary'],
    'controllo.html': ['gary.webp', 'badge-stella.svg', 'Gary'],
    'invitati.html': ['patrick-laureato.webp', 'pergamena.svg', 'Patrick con il tocco da laureato'],
    'moderazione.html': ['gary.webp', 'timone.svg', 'Gary']
  };
  function baseTema() {
    var script = document.querySelector('script[src*="tema-spongebob.js"]');
    if (!script) return '../tema-spongebob/';
    return script.getAttribute('src').replace(/js\/tema-spongebob\.js.*$/, '');
  }
  function montaHost() {
    var header = document.querySelector('.game-header');
    if (!header || header.querySelector('.sb-host')) return;
    var pagina = location.pathname.split('/').pop() || 'index.html';
    var scelta = HOST[pagina];
    if (!scelta) return;
    var base = baseTema();
    var deco = document.createElement('img');
    deco.className = 'sb-host-deco';
    deco.src = base + 'img/decorazioni/' + scelta[1];
    deco.alt = '';
    deco.setAttribute('aria-hidden', 'true');
    var host = document.createElement('img');
    host.className = 'sb-host';
    host.src = base + 'img/' + scelta[0];
    host.alt = scelta[2];
    header.appendChild(deco);
    header.appendChild(host);
  }
  function montaMeduse() {
    if (!document.querySelector('.sb-home-hero')) return;
    if (document.querySelector('.sb-medusa-deco')) return;
    var base = baseTema();
    ['a', 'b', 'c'].forEach(function (pos) {
      var m = document.createElement('img');
      m.className = 'sb-medusa-deco sb-medusa-deco--' + pos;
      m.src = base + 'img/decorazioni/medusa.svg';
      m.alt = '';
      m.setAttribute('aria-hidden', 'true');
      document.body.appendChild(m);
    });
  }

  function avvia() {
    var impostazione = document.body.getAttribute('data-sb-bolle');
    if (impostazione !== 'no') {
      var n = parseInt(impostazione, 10);
      creaBolle(isNaN(n) ? 18 : n);
    }
    attivaReveal();
    montaHost();
    montaMeduse();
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
