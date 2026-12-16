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

/* ── RANA MASCOTTE ── */
const Frog = (() => {
  let el, bubble, hideT;
  function mount(){
    if(el || document.body.dataset.noFrog !== undefined) return;
    el = document.createElement('div');
    el.className = 'frog-mascot';
    el.innerHTML = '<span class="frog-face">🐸</span><span class="frog-bubble"></span>';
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

document.addEventListener('DOMContentLoaded', () => { Frog.mount(); mountSoundToggle(); });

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
