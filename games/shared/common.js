/* Utilità condivise: escape, suoni, Rana mascotte, telefono, QR code, classifica della serata.
   Tutto è opzionale: ogni modulo controlla da solo se ha ciò che gli serve. */

function esc(s){ return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* ── SUONI (sintetizzati con Web Audio, nessun file da scaricare) ── */
const Sfx = (() => {
  let ctx = null;
  let muted = localStorage.getItem('vikyMute') === '1';
  function ac(){
    if(!ctx){ const C = window.AudioContext || window.webkitAudioContext; if(!C) return null; ctx = new C(); }
    if(ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, start, dur, type='sine', vol=.18, slideTo=null){
    const a = ac(); if(!a) return;
    const t = a.currentTime + start;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if(slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + .02);
  }
  function noise(start, dur, vol=.25){
    const a = ac(); if(!a) return;
    const len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for(let i=0;i<len;i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/len, 3);
    const src = a.createBufferSource(), g = a.createGain();
    src.buffer = buf; g.gain.value = vol;
    src.connect(g).connect(a.destination);
    src.start(a.currentTime + start);
  }
  const SOUNDS = {
    pop:     () => tone(660, 0, .08, 'triangle', .15, 990),
    tick:    () => tone(1200, 0, .04, 'square', .05),
    win:     () => [523,659,784].forEach((f,i)=>tone(f, i*.09, .22, 'triangle')),
    jackpot: () => [523,659,784,1047,784,1047].forEach((f,i)=>tone(f, i*.11, .3, 'triangle', .2)),
    lose:    () => tone(330, 0, .45, 'sawtooth', .08, 110),
    buzz:    () => tone(140, 0, .5, 'square', .12),
    hammer:  () => { noise(0, .12, .5); tone(110, 0, .25, 'sine', .3, 60); },
    gong:    () => { tone(98, 0, 2.2, 'sine', .3); tone(196, 0, 1.6, 'sine', .12); tone(293, 0, 1.2, 'sine', .06); },
    timeup:  () => [880,0,880,0,880].forEach((f,i)=>f && tone(f, i*.12, .1, 'square', .1)),
  };
  function play(name){ if(muted) return; try{ SOUNDS[name] && SOUNDS[name](); }catch(e){} }
  function toggle(){ muted = !muted; localStorage.setItem('vikyMute', muted ? '1' : '0'); return muted; }
  return { play, toggle, get muted(){ return muted; } };
})();

/* ── RANA MASCOTTE (SVG animato: sbatte le palpebre, esulta a braccia alzate, fa il broncio) ── */
const FROG_SVG = `<svg class="frog-svg" viewBox="0 0 100 100" aria-hidden="true">
  <defs>
    <radialGradient id="fgSkin" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#c9f59a"/><stop offset=".45" stop-color="#6cc94a"/><stop offset="1" stop-color="#2d7a2a"/></radialGradient>
    <radialGradient id="fgBelly" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#e3d08a"/></radialGradient>
  </defs>
  <ellipse cx="50" cy="96" rx="30" ry="4" fill="#000" opacity=".25"/>
  <g class="arm l"><ellipse cx="22" cy="72" rx="7" ry="13" fill="url(#fgSkin)" transform="rotate(25 22 72)"/></g>
  <g class="arm r"><ellipse cx="78" cy="72" rx="7" ry="13" fill="url(#fgSkin)" transform="rotate(-25 78 72)"/></g>
  <ellipse cx="50" cy="74" rx="27" ry="22" fill="url(#fgSkin)"/>
  <ellipse cx="50" cy="78" rx="17" ry="14" fill="url(#fgBelly)"/>
  <circle cx="33" cy="30" r="13" fill="url(#fgSkin)"/><circle cx="67" cy="30" r="13" fill="url(#fgSkin)"/>
  <ellipse cx="50" cy="48" rx="33" ry="21" fill="url(#fgSkin)"/>
  <circle cx="33" cy="30" r="9" fill="#fff"/><circle cx="67" cy="30" r="9" fill="#fff"/>
  <g class="pupil"><circle cx="35" cy="31" r="4.5" fill="#132"/><circle cx="69" cy="31" r="4.5" fill="#132"/>
    <circle cx="36.5" cy="29" r="1.6" fill="#fff"/><circle cx="70.5" cy="29" r="1.6" fill="#fff"/></g>
  <ellipse class="lid" cx="33" cy="30" rx="9.6" ry="9.6" fill="#5bb83f"/>
  <ellipse class="lid r" cx="67" cy="30" rx="9.6" ry="9.6" fill="#5bb83f"/>
  <ellipse cx="25" cy="50" rx="5" ry="3" fill="#ff8fb0" opacity=".6"/><ellipse cx="75" cy="50" rx="5" ry="3" fill="#ff8fb0" opacity=".6"/>
  <path class="m-happy" d="M36 50 Q50 64 64 50 Q50 56 36 50 Z" fill="#7a1a20"/>
  <path class="m-sad" d="M38 58 Q50 48 62 58" fill="none" stroke="#1d4a1a" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="40" cy="40" rx="10" ry="3" fill="#fff" opacity=".25" transform="rotate(-12 40 40)"/>
</svg>`;
const Frog = (() => {
  let el, bubble, hideT;
  function mount(){
    if(el || document.body.dataset.noFrog !== undefined) return;
    /* Dentro lo schermo del proiettore c'è già la rana di schermo.html */
    try{ if(window.frameElement && window.parent.document.body.hasAttribute('data-screen')) return; }catch(e){}
    el = document.createElement('div');
    el.className = 'frog-mascot';
    el.innerHTML = '<span class="frog-face">' + FROG_SVG + '</span><span class="frog-bubble"></span>';
    el.title = 'Ciao!';
    el.addEventListener('click', () => say(['Tipo… ciao!','Ho i piedi freddi.','Sono già indietro.','Airdrop in arrivo!'][Math.floor(Math.random()*4)]));
    document.body.appendChild(el);
    bubble = el.querySelector('.frog-bubble');
  }
  function react(cls, ms=1400){
    if(!el) return;
    el.classList.remove('cheer','oops'); void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(()=>el.classList.remove(cls), ms);
  }
  function say(text, ms=2600){
    if(!el) return;
    bubble.textContent = text;
    el.classList.add('talking');
    clearTimeout(hideT); hideT = setTimeout(()=>el.classList.remove('talking'), ms);
  }
  return {
    mount,
    cheer(text){ react('cheer'); if(text) say(text); },
    oops(text){ react('oops'); if(text) say(text); },
    say,
  };
})();

/* ── TELEFONO: schermo sempre acceso e vibrazione ── */
const Phone = (() => {
  let lock = null, wanted = false;
  async function acquire(){
    try{ if('wakeLock' in navigator && document.visibilityState === 'visible') lock = await navigator.wakeLock.request('screen'); }catch(e){}
  }
  document.addEventListener('visibilitychange', () => { if(wanted && document.visibilityState === 'visible') acquire(); });
  return {
    keepAwake(){ wanted = true; acquire(); },
    buzz(pattern=120){ try{ navigator.vibrate && navigator.vibrate(pattern); }catch(e){} },
  };
})();

/* ── QR CODE (usa la libreria qrcode-generator se caricata) ── */
const QR = {
  render(el, url, cell=6){
    if(!el) return;
    if(typeof qrcode !== 'function'){ el.textContent = url; return; }
    const q = qrcode(0, 'M'); q.addData(url); q.make();
    el.innerHTML = q.createSvgTag({ cellSize: cell, margin: 2, scalable: true });
  },
  url(page){ return new URL(page, location.href).href; },
};

/* ── CLASSIFICA DELLA SERATA (Firebase: serata/giocatori, serata/eventi) ── */
const Serata = {
  key(name){ return String(name).trim().toLowerCase().replace(/[^a-z0-9àèéìòù]+/g,'-').replace(/^-|-$/g,'') || 'anonimo'; },
  add(name, { shots=0, points=0 } = {}, gioco=''){
    if(typeof db === 'undefined' || !db || !name || (!shots && !points)) return;
    name = String(name).trim().slice(0, 24);
    db.ref(`serata/giocatori/${Serata.key(name)}`).transaction(p => {
      p = p || { name, shots: 0, points: 0 };
      p.name = p.name || name;
      p.shots = Math.max(0, (p.shots || 0) + shots);
      p.points = Math.max(0, (p.points || 0) + points);
      return p;
    });
    db.ref('serata/eventi').push({ name, shots, points, gioco, t: Date.now() });
  },
};

/* ── PULSANTE AUDIO nell'header (nello spazio vuoto a destra) ── */
function mountSoundToggle(){
  const spacer = document.querySelector('.game-header > div:last-child');
  if(!spacer || spacer.children.length || spacer.textContent.trim()) return;
  const b = document.createElement('button');
  b.className = 'sfx-toggle';
  const paint = () => { b.textContent = Sfx.muted ? '🔇' : '🔊'; b.title = Sfx.muted ? 'Attiva suoni' : 'Disattiva suoni'; };
  b.onclick = () => { Sfx.toggle(); paint(); if(!Sfx.muted) Sfx.play('pop'); };
  paint();
  spacer.appendChild(b);
}

/* ═══════════ EFFETTI: comparse, inclinazione, numeri, coriandoli, momenti ═══════════ */
const Fx = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;

  /* Comparsa allo scorrimento per [data-reveal]; i figli di [data-stagger] entrano uno dopo l'altro */
  let io = null;
  function reveal(root=document){
    root.querySelectorAll('[data-stagger]').forEach(box => {
      const step = parseFloat(box.dataset.stagger) || 70;
      [...box.children].forEach((c, i) => {
        if(!c.hasAttribute('data-reveal')) c.setAttribute('data-reveal', box.dataset.revealKind || 'up');
        c.style.setProperty('--rd', (i * step) + 'ms');
      });
    });
    const els = root.querySelectorAll('[data-reveal]:not(.in)');
    if(!('IntersectionObserver' in window) || calm){ els.forEach(e => e.classList.add('in')); return; }
    io = io || new IntersectionObserver(es => es.forEach(e => {
      if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(e => io.observe(e));
  }

  /* Schede che si inclinano verso il puntatore, con riflesso */
  function tilt(sel, max=10){
    if(calm || touch) return;
    document.querySelectorAll(sel).forEach(el => {
      if(el.dataset.tilt) return; el.dataset.tilt = '1';
      el.classList.add('tilt');
      if(getComputedStyle(el).position === 'static') el.style.position = 'relative';
      const g = document.createElement('span'); g.className = 'tilt-glare'; el.appendChild(g);
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.classList.add('tilting');
        el.style.transform = `perspective(800px) rotateX(${(.5 - y) * max}deg) rotateY(${(x - .5) * max}deg) translateZ(0)`;
        el.style.setProperty('--gx', (x * 100) + '%'); el.style.setProperty('--gy', (y * 100) + '%');
      });
      el.addEventListener('pointerleave', () => { el.classList.remove('tilting'); el.style.transform = ''; });
    });
  }

  /* Divide un testo in lettere animate (mantiene gli spazi) */
  function splitLetters(el, baseMs=0){
    if(!el || calm) return;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if(n.nodeType === 3){
          const frag = document.createDocumentFragment();
          [...n.textContent].forEach(ch => {
            if(/\s/.test(ch)){ frag.appendChild(document.createTextNode(ch)); return; }
            const sp = document.createElement('span'); sp.className = 'split-char'; sp.textContent = ch;
            sp.style.setProperty('--i', splitLetters.i++); sp.style.setProperty('--base', baseMs + 'ms');
            frag.appendChild(sp);
          });
          n.replaceWith(frag);
        }else if(n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    splitLetters.i = 0; walk(el);
  }

  /* Numero che rotola dal valore attuale al nuovo */
  function count(el, to, ms=900){
    if(!el) return;
    const from = parseFloat(el.dataset.val ?? el.textContent) || 0;
    el.dataset.val = to;
    if(calm || from === to){ el.textContent = to; return; }
    const t0 = performance.now();
    const step = now => {
      const k = Math.min((now - t0) / ms, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if(k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }

  /* Riordina una lista con animazione (FLIP): chiamare prima di cambiare il DOM, poi la funzione restituita */
  function flip(container, keyAttr='data-key'){
    const before = new Map();
    container.querySelectorAll(`[${keyAttr}]`).forEach(c => before.set(c.getAttribute(keyAttr), c.getBoundingClientRect().top));
    return () => {
      if(calm) return;
      container.querySelectorAll(`[${keyAttr}]`).forEach(c => {
        const old = before.get(c.getAttribute(keyAttr));
        if(old === undefined){ c.animate([{opacity:0, transform:'translateX(-30px)'},{opacity:1, transform:'none'}], {duration:500, easing:'cubic-bezier(.16,1,.3,1)'}); return; }
        const dy = old - c.getBoundingClientRect().top;
        if(dy) c.animate([{transform:`translateY(${dy}px)`},{transform:'none'}], {duration:650, easing:'cubic-bezier(.34,1.3,.64,1)'});
      });
    };
  }

  function confetti(n=140){
    if(calm) return;
    const colors = ['#C9973A','#E8C97A','#2D5A3D','#8B2020','#F5F0E8','#ff8fb0','#7fdc4c'];
    for(let i = 0; i < n; i++){
      const c = document.createElement('div');
      const s = 6 + Math.random() * 9;
      c.className = 'fx-confetti';
      c.style.cssText = `left:${Math.random()*100}vw;width:${s}px;height:${s * (Math.random() > .5 ? 1 : .45)}px;background:${colors[i % colors.length]};border-radius:${Math.random() > .5 ? '50%' : '2px'};animation-duration:${1.8 + Math.random() * 2.2}s;animation-delay:${Math.random() * .6}s;--dx:${(Math.random() - .5) * 200}px;--rot:${360 + Math.random() * 900}deg;`;
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 5200);
    }
  }

  /* Barra di avanzamento in cima alle pagine lunghe */
  function progress(){
    if(document.body.dataset.noProgress !== undefined) return;
    const bar = document.createElement('div'); bar.className = 'scroll-progress'; document.body.appendChild(bar);
    const upd = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 40 ? scrollY / h : 0})`;
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  return { reveal, tilt, splitLetters, count, flip, confetti, progress, calm, touch };
})();

/* ── MOMENTI A TUTTO SCHERMO: Moment.show({emoji,title,sub,ms,confetti}), await Moment.countdown(3) ── */
const Moment = (() => {
  let cur = null;
  function close(){ if(!cur) return; const m = cur; cur = null; m.classList.add('out'); setTimeout(() => m.remove(), 400); }
  function show({ emoji='', title='', sub='', ms=2600, confetti=false, sound='' } = {}){
    close();
    const m = document.createElement('div'); m.className = 'moment';
    m.innerHTML = (emoji ? `<div class="m-emoji">${esc(emoji)}</div>` : '') + `<div class="m-title">${esc(title)}</div>` + (sub ? `<div class="m-sub">${esc(sub)}</div>` : '');
    document.body.appendChild(m); cur = m;
    if(sound) Sfx.play(sound);
    if(confetti) Fx.confetti();
    return new Promise(r => setTimeout(() => { if(cur === m) close(); r(); }, ms));
  }
  async function countdown(n=3, label='Si parte!'){
    close();
    const m = document.createElement('div'); m.className = 'moment'; document.body.appendChild(m); cur = m;
    for(let i = n; i > 0; i--){
      m.innerHTML = `<div class="m-count">${i}</div>`;
      Sfx.play('tick'); Phone.buzz(40);
      await new Promise(r => setTimeout(r, 850));
    }
    m.innerHTML = `<div class="m-title">${esc(label)}</div>`;
    Sfx.play('win');
    await new Promise(r => setTimeout(r, 750));
    if(cur === m) close();
  }
  return { show, countdown, close };
})();

/* Piccola vibrazione a ogni tocco di un pulsante (solo telefoni) */
document.addEventListener('pointerdown', e => {
  if(e.pointerType !== 'touch') return;
  if(e.target.closest('button,.btn,.big-btn,.game-btn,a.tile,.tile')) Phone.buzz(8);
}, { passive: true });

document.addEventListener('DOMContentLoaded', () => { Frog.mount(); mountSoundToggle(); Fx.reveal(); Fx.progress(); });

/* ── MODERAZIONE (Firebase: moderazione/messaggi/{id}, moderazione/album/{id} = true se nascosto) ── */
const Mod = {
  hidden: { messaggi: {}, album: {} },
  watch(cb){
    if(typeof db === 'undefined' || !db) return;
    db.ref('moderazione').on('value', s => {
      const v = s.val() || {};
      Mod.hidden = { messaggi: v.messaggi || {}, album: v.album || {} };
      cb && cb(Mod.hidden);
    });
  },
  isHidden(kind, id){ return !!(Mod.hidden[kind] && Mod.hidden[kind][id]); },
};

/* ── GIOCATORE (identità unica per tutti i giochi dal telefono) ──
   Si sceglie il nome una volta sola (in gioca.html o in qualsiasi pagina giocatori) e vale ovunque.
   Ripresi i vecchi id/nomi, così chi era già iscritto non perde nulla. */
const Player = {
  id(){
    let id = localStorage.getItem('vikyPlayerId') || localStorage.getItem('astaPlayerId')
          || localStorage.getItem('verdettoPlayerId') || localStorage.getItem('quizPlayerId');
    if(!id) id = 'p' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('vikyPlayerId', id);
    return id;
  },
  name(){
    return localStorage.getItem('vikyPlayerName') || localStorage.getItem('verdettoPlayerName')
        || localStorage.getItem('astaPlayerName') || localStorage.getItem('quizName') || '';
  },
  setName(n){
    n = String(n || '').trim().slice(0, 24);
    if(n) localStorage.setItem('vikyPlayerName', n);
    return n;
  },
};

/* ── HUB DEI TELEFONI: regia/telefoni = {game, t} dice a gioca.html quale gioco mostrare ── */
const Hub = {
  setGame(game){
    if(typeof db === 'undefined' || !db) return;
    db.ref('regia/telefoni').set({ game, t: Date.now() });
  },
};

/* Dentro gioca.html la pagina del gioco non mostra "← Torna": si resta nell'hub */
(() => {
  try{
    if(window.parent !== window && window.parent.document.body.hasAttribute('data-hub')){
      document.documentElement.classList.add('in-hub');
      const st = document.createElement('style');
      st.textContent = '.in-hub .back-btn{visibility:hidden;}';
      document.head.appendChild(st);
    }
  }catch(e){}
})();
