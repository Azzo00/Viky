/* Indovina Chi: stato condiviso e rendering facce.
   Firebase:
     indovinaChi/giocatori/{playerId} = {name,t}
     indovinaChi/state = {phase,round,order,turnIndex,turnId,turnName,
       question,answer,history,guess,winner,revealed,updatedAt}
   Fasi: attesa -> domanda -> risposta -> esito -> domanda...
         indovinello -> rivelato (giusto) oppure esito (sbagliato) */
(function (root) {
  'use strict';
  const config = root.INDOVINA_CHI_CONFIG || { quadro: {}, persone: [] };
  const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function initialState(round) {
    return {
      phase: 'attesa', round: round || 1, order: [], turnIndex: 0,
      turnId: '', turnName: '', question: null, answer: '', history: [],
      guess: null, winner: null, revealed: false, updatedAt: Date.now()
    };
  }
  function orderedPlayers(players) {
    return Object.entries(players || {})
      .filter(([, p]) => p && p.name)
      .sort((a, b) => (a[1].t || 0) - (b[1].t || 0) || a[1].name.localeCompare(b[1].name, 'it'))
      .map(([id, p]) => ({ id, name: String(p.name).slice(0, 24) }));
  }
  function withTurn(state) {
    const order = state.order || [];
    const i = order.length ? ((state.turnIndex || 0) % order.length + order.length) % order.length : 0;
    state.turnIndex = i;
    state.turnId = order[i] ? order[i].id : '';
    state.turnName = order[i] ? order[i].name : '';
    return state;
  }
  function start(state, players) {
    const order = orderedPlayers(players);
    if (!order.length) return null;
    const next = initialState((state && state.round) || 1);
    next.phase = 'domanda'; next.order = order;
    return withTurn(next);
  }
  function ask(state, player, text) {
    text = String(text || '').trim().slice(0, 140);
    if (!state || state.phase !== 'domanda' || !player || state.turnId !== player.id || !text) return null;
    const next = Object.assign({}, state, {
      phase: 'risposta', answer: '',
      question: { byId: player.id, byName: player.name, text, t: Date.now() },
      updatedAt: Date.now()
    });
    return next;
  }
  function answer(state, value) {
    if (!state || state.phase !== 'risposta' || !state.question || !['si', 'no'].includes(value)) return null;
    const history = (state.history || []).concat([{
      byName: state.question.byName, text: state.question.text, answer: value, t: Date.now()
    }]).slice(-40);
    return Object.assign({}, state, { phase: 'esito', answer: value, history, updatedAt: Date.now() });
  }
  function nextTurn(state) {
    if (!state || !['esito', 'domanda'].includes(state.phase) || !(state.order || []).length) return null;
    const next = Object.assign({}, state, {
      phase: 'domanda', question: null, answer: '', guess: null,
      turnIndex: (state.turnIndex || 0) + 1, updatedAt: Date.now()
    });
    return withTurn(next);
  }
  function guess(state, player, person) {
    if (!state || !['domanda', 'esito'].includes(state.phase) || !player || !person) return null;
    return Object.assign({}, state, {
      phase: 'indovinello',
      guess: { byId: player.id, byName: player.name, personId: person.id, soprannome: person.soprannome, t: Date.now() },
      updatedAt: Date.now()
    });
  }
  function judgeGuess(state, correct) {
    if (!state || state.phase !== 'indovinello' || !state.guess) return null;
    const history = (state.history || []).concat([{
      byName: state.guess.byName, text: 'È ' + state.guess.soprannome + '?',
      answer: correct ? 'si' : 'no', guess: true, t: Date.now()
    }]).slice(-40);
    if (correct) {
      return Object.assign({}, state, {
        phase: 'rivelato', revealed: true, history,
        winner: { id: state.guess.byId, name: state.guess.byName, soprannome: state.guess.soprannome },
        updatedAt: Date.now()
      });
    }
    return Object.assign({}, state, { phase: 'esito', answer: 'no', history, updatedAt: Date.now() });
  }
  function reveal(state) {
    if (!state) return null;
    return Object.assign({}, state, { phase: 'rivelato', revealed: true, updatedAt: Date.now() });
  }
  function reset(state) { return initialState(((state && state.round) || 1) + 1); }

  const SKIN = ['#ffd9b3', '#f2b98a', '#c68642', '#8d5524', '#ffe0bd', '#e0ac69'];
  const HAIR = ['#3b2416', '#151515', '#7a4a21', '#d9a441', '#b5522d', '#5b5b5b'];
  const BG = ['#8fe3ff', '#ffd6e8', '#c8f7c5', '#ffe29a', '#d6ccff', '#ffc4a3'];
  function hash(s) { let h = 0; String(s).split('').forEach(c => h = (h * 31 + c.charCodeAt(0)) >>> 0); return h; }
  function placeholderAvatar(person) {
    const h = hash(person.id || person.soprannome);
    const skin = SKIN[h % SKIN.length], hair = HAIR[(h >> 3) % HAIR.length], bg = BG[(h >> 5) % BG.length];
    const glasses = h % 3 === 0, cap = h % 4 === 0, beard = h % 5 === 0;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="Avatar segnaposto ${escHtml(person.soprannome)}">
      <rect width="200" height="200" fill="${bg}"/><circle cx="42" cy="42" r="13" fill="#fff" opacity=".55"/><circle cx="164" cy="58" r="9" fill="#fff" opacity=".5"/>
      <path d="M35 200c8-42 34-58 65-58s57 16 65 58z" fill="#147d9c" stroke="#073b5a" stroke-width="5"/>
      <circle cx="100" cy="94" r="52" fill="${skin}" stroke="#073b5a" stroke-width="5"/>
      <path d="M48 88c2-42 24-62 52-62s50 20 52 62c-18-24-34-30-52-30s-34 6-52 30z" fill="${hair}"/>
      ${cap ? '<path d="M42 62h116l-12-24H58z" fill="#e63946" stroke="#073b5a" stroke-width="5"/><rect x="34" y="58" width="132" height="13" rx="6" fill="#ffd93b" stroke="#073b5a" stroke-width="4"/>' : ''}
      <circle cx="80" cy="96" r="6" fill="#17202a"/><circle cx="120" cy="96" r="6" fill="#17202a"/>
      ${glasses ? '<g fill="none" stroke="#073b5a" stroke-width="5"><circle cx="80" cy="96" r="17"/><circle cx="120" cy="96" r="17"/><path d="M97 96h6"/></g>' : ''}
      <path d="M82 122q18 15 36 0" fill="none" stroke="#7a2d20" stroke-width="6" stroke-linecap="round"/>
      ${beard ? '<path d="M62 112c4 34 20 48 38 48s34-14 38-48c-12 12-24 16-38 16s-26-4-38-16z" fill="' + hair + '" opacity=".9"/>' : ''}
      <circle cx="63" cy="116" r="8" fill="#ff9fb2" opacity=".65"/><circle cx="137" cy="116" r="8" fill="#ff9fb2" opacity=".65"/>
    </svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }
  function personPhoto(person) { return person.foto || placeholderAvatar(person); }
  function faceCard(person, opts) {
    opts = opts || {};
    const closed = !!opts.closed, selected = !!opts.selected;
    const tag = opts.interactive ? 'button' : 'div';
    const attrs = opts.interactive
      ? ` type="button" data-person="${escHtml(person.id)}" aria-pressed="${closed}" aria-label="${closed ? 'Riapri' : 'Scarta'} ${escHtml(person.soprannome)}"`
      : '';
    return `<${tag} class="ic-face${closed ? ' closed' : ''}${selected ? ' selected' : ''}"${attrs}>
      <span class="ic-photo"><img src="${escHtml(personPhoto(person))}" alt="${escHtml(person.soprannome)}" loading="lazy">
      <span class="ic-shutter" aria-hidden="true"><span>✕</span></span></span>
      <span class="ic-name">${escHtml(person.soprannome)}</span>
      ${person.dettagli ? `<span class="ic-details">${escHtml(person.dettagli)}</span>` : ''}
    </${tag}>`;
  }
  function quadroHtml(revealed, small) {
    const q = config.quadro || {};
    const img = q.foto
      ? `<img class="ic-quadro-img" src="${escHtml(q.foto)}" alt="${escHtml(q.alt || 'Quadro misterioso')}">`
      : `<div class="ic-quadro-placeholder" aria-label="Quadro in arrivo"><span>?</span><small>Quadro in arrivo</small></div>`;
    return `<div class="ic-quadro${revealed ? ' revealed' : ' covered'}${small ? ' small' : ''}">
      <div class="ic-frame">${img}<div class="ic-veil" aria-hidden="true"><span>?</span><small>${escHtml(q.didascalia || 'Chi è nel quadro?')}</small></div></div>
    </div>`;
  }
  function phaseText(state, myId) {
    if (!state || state.phase === 'attesa') return 'In attesa dei giocatori: il conduttore avvia la partita quando siete pronti.';
    if (state.phase === 'domanda') return state.turnId === myId ? 'Tocca a te: fai 1 domanda con risposta Sì o No.' : `Tocca a ${state.turnName}: 1 domanda a testa.`;
    if (state.phase === 'risposta') return `${state.question.byName} chiede: “${state.question.text}” — il conduttore risponde Sì o No.`;
    if (state.phase === 'esito') return `Risposta: ${state.answer === 'si' ? 'SÌ ✅' : 'NO ❌'} — scartate le facce, poi turno successivo.`;
    if (state.phase === 'indovinello') return `${state.guess.byName} prova a indovinare: “È ${state.guess.soprannome}?”`;
    if (state.phase === 'rivelato') return state.winner ? `🎉 Ha indovinato ${state.winner.name}: era ${state.winner.soprannome}!` : '🎉 Quadro rivelato!';
    return 'Partita in corso.';
  }

  const api = { config, initialState, orderedPlayers, start, ask, answer, nextTurn, guess, judgeGuess, reveal, reset, placeholderAvatar, personPhoto, faceCard, quadroHtml, phaseText, escHtml };
  root.IndovinaChi = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
