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
     rotazione dei 7 personaggi laureati (SpongeBob, Patrick, Gary, Squiddi, Mr. Krabs, Sandy, Plankton) + decorazione tematica.
     Solo decorativo, dentro i bordi, mai sopra titolo o pulsante audio. */
  var HOST = {
    'slot.html': ['spongebob-laureato.webp', 'logo-granchio.svg', 'SpongeBob con il tocco da laureato'],
    'grafici.html': ['personaggi/krabs-laureato.webp?v=2', 'pergamena.svg', 'Mr. Krabs con il tocco da laureato'],
    'paese.html': ['personaggi/sandy-laureata.webp', 'conchiglia.svg', 'Sandy con il tocco da laureata'],
    'asta.html': ['personaggi/krabs-laureato.webp?v=2', 'logo-granchio.svg', 'Mr. Krabs con il tocco da laureato'],
    'asta-giocatori.html': ['personaggi/krabs-laureato.webp?v=2', 'logo-granchio.svg', 'Mr. Krabs con il tocco da laureato'],
    'asta-victoria.html': ['personaggi/krabs-laureato.webp?v=2', 'rana.svg', 'Mr. Krabs con il tocco da laureato'],
    'asta-proiettore.html': ['personaggi/krabs-laureato.webp?v=2', 'logo-granchio.svg', 'Mr. Krabs con il tocco da laureato'],
    'roulette.html': ['patrick-laureato.webp', 'medusa.svg', 'Patrick con il tocco da laureato'],
    'avanti.html': ['patrick-laureato.webp', 'tocco-laureato.svg', 'Patrick con il tocco da laureato'],
    'taboo.html': ['personaggi/squiddi-laureato.webp', 'conchiglia.svg', 'Squiddi con il tocco da laureato'],
    'taboo-proiettore.html': ['personaggi/squiddi-laureato.webp', 'conchiglia.svg', 'Squiddi con il tocco da laureato'],
    'taboo-giocatori.html': ['personaggi/squiddi-laureato.webp', 'conchiglia.svg', 'Squiddi con il tocco da laureato'],
    'dado.html': ['patrick-laureato.webp', 'corallo.svg', 'Patrick con il tocco da laureato'],
    'verdetto.html': ['personaggi/plankton-laureato.webp', 'timone.svg', 'Plankton con il tocco da laureato'],
    'verdetto-giocatori.html': ['personaggi/plankton-laureato.webp', 'timone.svg', 'Plankton con il tocco da laureato'],
    'verdetto-victoria.html': ['personaggi/plankton-laureato.webp', 'rana.svg', 'Plankton con il tocco da laureato'],
    'verdetto-proiettore.html': ['personaggi/plankton-laureato.webp', 'timone.svg', 'Plankton con il tocco da laureato'],
    'chi-lha-detto.html': ['personaggi/squiddi-laureato.webp', 'pergamena.svg', 'Squiddi con il tocco da laureato'],
    'chi-lha-detto-voto.html': ['personaggi/squiddi-laureato.webp', 'pergamena.svg', 'Squiddi con il tocco da laureato'],
    'quiz.html': ['personaggi/sandy-laureata.webp', 'fiore-nuvola.svg', 'Sandy con il tocco da laureata'],
    'quiz-buzzer.html': ['personaggi/sandy-laureata.webp', 'fiore-nuvola.svg', 'Sandy con il tocco da laureata'],
    'sfida.html': ['personaggi/plankton-laureato.webp', 'medusa.svg', 'Plankton con il tocco da laureato'],
    'classifica.html': ['gary.webp', 'badge-stella.svg', 'Gary'],
    'foto.html': ['personaggi/sandy-laureata.webp', 'casa-ananas.svg', 'Sandy con il tocco da laureata'],
    'bacheca.html': ['personaggi/squiddi-laureato.webp', 'conchiglia.svg', 'Squiddi con il tocco da laureato'],
    'premi.html': ['personaggi/krabs-laureato.webp?v=2', 'badge-stella.svg', 'Mr. Krabs con il tocco da laureato'],
    'premi-voto.html': ['personaggi/krabs-laureato.webp?v=2', 'badge-stella.svg', 'Mr. Krabs con il tocco da laureato'],
    'dedica.html': ['personaggi/squiddi-laureato.webp', 'corallo.svg', 'Squiddi con il tocco da laureato'],
    'copertina.html': ['spongebob-laureato.webp', 'rana.svg', 'SpongeBob con il tocco da laureato'],
    'regia.html': ['personaggi/plankton-laureato.webp', 'timone.svg', 'Plankton con il tocco da laureato'],
    'controllo.html': ['gary.webp', 'badge-stella.svg', 'Gary'],
    'invitati.html': ['patrick-laureato.webp', 'pergamena.svg', 'Patrick con il tocco da laureato'],
    'moderazione.html': ['personaggi/squiddi-laureato.webp', 'timone.svg', 'Squiddi con il tocco da laureato'],
    'finale.html': ['personaggi/krabs-laureato.webp?v=2', 'badge-stella.svg', 'Mr. Krabs con il tocco da laureato'],
    'gioca.html': ['spongebob-laureato.webp', 'casa-ananas.svg', 'SpongeBob con il tocco da laureato'],
    'indovina-chi.html': ['personaggi/sandy-laureata.webp', 'fiore-nuvola.svg', 'Sandy con il tocco da laureata'],
    'indovina-chi-giocatori.html': ['personaggi/sandy-laureata.webp', 'fiore-nuvola.svg', 'Sandy con il tocco da laureata'],
    'schermo.html': ['personaggi/squiddi-laureato.webp', 'medusa.svg', 'Squiddi con il tocco da laureato']
  };
  function baseTema() {
    var script = document.querySelector('script[src*="tema-spongebob.js"]');
    if (!script) return '../tema-spongebob/';
    return script.getAttribute('src').replace(/js\/tema-spongebob\.js.*$/, '');
  }

  /* Viky Rana animata trasparente: video sopra, immagine esatta sotto.
     Se autoplay/WebM alpha non vanno (iPhone) o reduced motion, resta l'immagine. */
  function vikyRanaVideoMarkup(classeImg) {
    var base = baseTema();
    return '<span class="sb-viky-video-wrap">' +
      '<img class="' + classeImg + '" alt="Viky Rana" src="' + base + 'img/viky-rana.webp">' +
      '<video class="sb-viky-video" autoplay muted loop playsinline preload="metadata" poster="' + base + 'img/viky-rana.webp" aria-hidden="true" tabindex="-1">' +
      '<source src="' + base + 'video/viky-rana-trasparente.webm" type="video/webm; codecs=vp9"></video></span>';
  }
  function attivaVikyVideo(radice) {
    (radice || document).querySelectorAll('.sb-viky-video').forEach(function (v) {
      if (v.dataset.sbAttivo) return; v.dataset.sbAttivo = '1';
      var wrap = v.closest('.sb-viky-video-wrap');
      function fallback(){ v.remove(); if (wrap) wrap.classList.remove('sb-viky-video--play'); }
      /* Safari (iPhone/iPad, anche Chrome su iOS, e Safari su Mac) riproduce il WebM ma senza trasparenza: riquadro nero. Lì resta l'immagine. */
      var ua = navigator.userAgent || '';
      var senzaAlfa = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (/Safari\//.test(ua) && !/(Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS|Android)/.test(ua));
      if (riduciMovimento || senzaAlfa || !v.canPlayType || !v.canPlayType('video/webm; codecs="vp9"')) { fallback(); return; }
      v.muted = true; v.defaultMuted = true;
      v.addEventListener('playing', function(){ if (wrap) wrap.classList.add('sb-viky-video--play'); });
      v.addEventListener('error', fallback);
      var sorgente = v.querySelector('source'); if (sorgente) sorgente.addEventListener('error', fallback);
      function prova(){ var pr = v.play(); if (pr && pr.catch) pr.catch(fallback); }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function(voci){ voci.forEach(function(voce){
          if (voce.isIntersecting && !document.hidden) prova(); else v.pause();
        }); }, { threshold: .05 }).observe(v);
      } else prova();
      document.addEventListener('visibilitychange', function(){ if (document.hidden) v.pause(); });
    });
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
  function montaVikyRanaHome() {
    if (!document.querySelector('.sb-home-hero')) return;
    var mascotte = document.querySelector('.frog-mascot');
    if (!mascotte || mascotte.classList.contains('sb-home-viky-rana')) return;
    mascotte.classList.add('sb-home-viky-rana');
    mascotte.setAttribute('aria-hidden', 'true');
    mascotte.removeAttribute('title');
    mascotte.innerHTML = '<span class="sb-home-viky-rana-medaglione">' +
      vikyRanaVideoMarkup('sb-home-viky-rana-img') +
      '<span class="sb-home-viky-rana-cartello">Rana</span></span>';
    attivaVikyVideo(mascotte);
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


  var SCENE = {
    'index.html':'bikini','slot.html':'krusty','grafici.html':'aula','paese.html':'ananas',
    'asta.html':'krusty','asta-giocatori.html':'krusty','asta-victoria.html':'krusty','asta-proiettore.html':'krusty',
    'roulette.html':'meduse','avanti.html':'ananas','taboo.html':'aula','taboo-proiettore.html':'aula','taboo-giocatori.html':'aula',
    'dado.html':'krusty','verdetto.html':'aula','verdetto-giocatori.html':'aula','verdetto-victoria.html':'aula','verdetto-proiettore.html':'aula',
    'chi-lha-detto.html':'aula','chi-lha-detto-voto.html':'aula','quiz.html':'aula','quiz-buzzer.html':'aula',
    'sfida.html':'meduse','classifica.html':'palco','foto.html':'ananas','bacheca.html':'ananas',
    'premi.html':'palco','premi-voto.html':'palco','dedica.html':'meduse','copertina.html':'ananas',
    'regia.html':'krusty','controllo.html':'aula','invitati.html':'ananas','moderazione.html':'aula',
    'finale.html':'palco','gioca.html':'ananas','indovina-chi.html':'meduse','indovina-chi-giocatori.html':'meduse','schermo.html':'bikini'
  };
  function paginaCorrente(){ return location.pathname.split('/').pop() || 'index.html'; }
  function impostaScena(){ document.body.dataset.sbScene = SCENE[paginaCorrente()] || 'bikini'; document.body.dataset.sbPageName = paginaCorrente(); }
  var hostTimer = null;
  function hostReact(tipo){
    var host = document.querySelector('.sb-host');
    if(!host) return;
    host.classList.remove('sb-host--vittoria','sb-host--errore','sb-host--rivelazione');
    void host.offsetWidth;
    host.classList.add('sb-host--' + tipo);
    clearTimeout(hostTimer);
    hostTimer = setTimeout(function(){ host.classList.remove('sb-host--' + tipo); }, 1300);
    if(tipo === 'vittoria') festeggia(36);
  }
  function osservaHost(){
    if(window.Frog && !window.Frog.__sbHostWrap){
      var cheer = window.Frog.cheer, oops = window.Frog.oops;
      window.Frog.cheer = function(t){ hostReact('vittoria'); return cheer && cheer.call(window.Frog,t); };
      window.Frog.oops = function(t){ hostReact('errore'); return oops && oops.call(window.Frog,t); };
      window.Frog.__sbHostWrap = true;
    }
    if(!('MutationObserver' in window)) return;
    var ultimo = 0;
    var oss = new MutationObserver(function(mutazioni){
      if(Date.now() - ultimo < 900) return;
      for(var i=0;i<mutazioni.length;i++){
        var el = mutazioni[i].target;
        if(!el || el.nodeType !== 1) continue;
        var cls = String(el.className || '');
        if(/(^|\s)(moment|winner|reveal-box|revealed|jackpot-text|win-glow)(\s|$)/.test(cls)){ ultimo=Date.now(); hostReact(/winner|jackpot|win-glow/.test(cls)?'vittoria':'rivelazione'); break; }
        if(/(^|\s)(wrong|oops|lose)(\s|$)/.test(cls)){ ultimo=Date.now(); hostReact('errore'); break; }
        if(/(^|\s)(correct|cheer)(\s|$)/.test(cls)){ ultimo=Date.now(); hostReact('vittoria'); break; }
      }
    });
    oss.observe(document.body,{subtree:true,attributes:true,attributeFilter:['class'],childList:true});
  }
  function montaAttesaViva(){
    if(document.querySelector('.sb-home-hero') || document.querySelector('.sb-waiting-decor')) return;
    var base = baseTema();
    var d = document.createElement('div');
    d.className = 'sb-waiting-decor'; d.setAttribute('aria-hidden','true');
    d.innerHTML = '<img class="sb-wait-jelly-a" alt="" src="'+base+'img/decorazioni/medusa.svg">' +
      '<img class="sb-wait-jelly-b" alt="" src="'+base+'img/decorazioni/medusa.svg">' +
      '<span class="sb-wait-frog-pos">' + vikyRanaVideoMarkup('sb-wait-frog sb-viky-rana-identica') + '</span>';
    document.body.appendChild(d); attivaVikyVideo(d);
  }
  function montaCaricamento(){
    if(document.querySelector('.sb-loading')) return;
    var base = baseTema();
    var o = document.createElement('div');
    o.className = 'sb-loading'; o.setAttribute('role','status');
    var bolle = '';
    for(var i=0;i<18;i++){ var dim=10+Math.random()*34; bolle += '<span style="left:'+(Math.random()*98)+'vw;width:'+dim+'px;height:'+dim+'px;animation-duration:'+(2.6+Math.random()*2.6)+'s;animation-delay:-'+(Math.random()*3)+'s"></span>'; }
    o.innerHTML = '<div class="sb-loading-bubbles" aria-hidden="true">'+bolle+'</div><div class="sb-loading-box">' +
      '<span class="sb-viky-rana-identica-wrap">' + vikyRanaVideoMarkup('sb-loading-frog sb-viky-rana-identica') + '</span>' +
      '<div class="sb-loading-title">Un attimo a Bikini Bottom</div>' +
      '<div class="sb-loading-sub">Stiamo gonfiando le bolle e svegliando Gary…</div></div>';
    document.body.appendChild(o); attivaVikyVideo(o);
    var mostrato = Date.now(), chiuso = false;
    function chiudi(){
      if(chiuso) return; chiuso = true;
      var attesa = Math.max(0, 520 - (Date.now() - mostrato));
      setTimeout(function(){ o.classList.add('sb-loading--via'); setTimeout(function(){ o.remove(); }, 500); }, attesa);
    }
    if(document.readyState === 'complete') chiudi();
    else window.addEventListener('load', chiudi, { once:true });
    setTimeout(function(){
      if(chiuso || !o.isConnected) return;
      var sub = o.querySelector('.sb-loading-sub');
      if(sub) sub.textContent = 'Ci sta mettendo un po’. Controlla la connessione: puoi aspettare, ricaricare o continuare comunque.';
      var b = document.createElement('button'); b.type='button'; b.textContent='Continua comunque';
      b.addEventListener('click', chiudi);
      var r = document.createElement('button'); r.type='button'; r.textContent='Ricarica';
      r.addEventListener('click', function(){ location.reload(); });
      o.querySelector('.sb-loading-box').appendChild(b); o.querySelector('.sb-loading-box').appendChild(r);
    }, 6000);
    setTimeout(chiudi, 12000);
  }

  function avvia() {
    var impostazione = document.body.getAttribute('data-sb-bolle');
    if (impostazione !== 'no') {
      var n = parseInt(impostazione, 10);
      creaBolle(isNaN(n) ? 18 : n);
    }
    impostaScena();
    montaCaricamento();
    attivaReveal();
    montaHost();
    montaAttesaViva();
    osservaHost();
    montaMeduse();
    montaVikyRanaHome();
    /* La ranocchia della home la crea common.js al DOMContentLoaded, dopo il tema: riprova lì e al load */
    document.addEventListener('DOMContentLoaded', montaVikyRanaHome);
    window.addEventListener('load', montaVikyRanaHome);
    document.querySelectorAll('[data-sb-festeggia]').forEach(function (el) {
      el.addEventListener('click', function () { festeggia(); });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', avvia);
  } else {
    avvia();
  }

  window.SBTema = { bolle: creaBolle, festeggia: festeggia, toast: toast, hostReact: hostReact, scene: SCENE, vikyRanaVideoMarkup: vikyRanaVideoMarkup, attivaVikyVideo: attivaVikyVideo };
})();
