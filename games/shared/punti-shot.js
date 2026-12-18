/* Punti e shot della serata: assegnazioni 3/2/1, squadre, annulla ultimo,
   idempotenza per partita/round e azzeramento separato dalle sessioni.
   Firebase: serata/giocatori, serata/eventi, serata/assegnazioni, serata/annullati */
(function (root) {
  'use strict';
  const key = name => String(name || '').trim().toLowerCase()
    .replace(/[^a-z0-9àèéìòù]+/g, '-').replace(/^-|-$/g, '') || 'anonimo';
  const cleanNames = names => [...new Set((Array.isArray(names) ? names : String(names || '').split(/[\n,;]+/))
    .map(n => String(n).trim().slice(0, 24)).filter(Boolean))];
  const safeKey = s => String(s || '').replace(/[^a-zA-Z0-9_-]+/g, '-').slice(0, 120);

  function ranking(people, field) {
    const list = Object.entries(people || {}).map(([k, p]) => ({ key: k, name: p.name || k, points: p.points || 0, shots: p.shots || 0 }))
      .sort((a, b) => b[field] - a[field] || a.name.localeCompare(b.name, 'it'));
    let pos = 0, prev = null;
    list.forEach((p, i) => { if (p[field] !== prev) { pos = i + 1; prev = p[field]; } p.pos = pos; p.tie = list.filter(x => x[field] === p[field]).length > 1; });
    return list;
  }
  function topTie(people) {
    const list = ranking(people, 'points').filter(p => p.points > 0);
    if (!list.length) return [];
    const top = list[0].points;
    const tied = list.filter(p => p.points === top);
    return tied.length > 1 ? tied : [];
  }

  async function claim(db, idemKey, meta) {
    if (!idemKey) return true;
    const ref = db.ref('serata/assegnazioni/' + safeKey(idemKey));
    const res = await ref.transaction(cur => cur ? undefined : { ...meta, t: Date.now() });
    return !!(res && res.committed);
  }
  async function applyOne(db, name, points, shots, gioco, gruppo, tipo) {
    await db.ref('serata/giocatori/' + key(name)).transaction(p => {
      p = p || { name, shots: 0, points: 0 };
      p.name = p.name || name;
      p.points = Math.max(0, (p.points || 0) + points);
      p.shots = Math.max(0, (p.shots || 0) + shots);
      return p;
    });
    await db.ref('serata/eventi').push({ name, points, shots, gioco: gioco || '', gruppo, tipo: tipo || 'assegnazione', t: Date.now() });
  }
  /* names: una persona o tutta la squadra (stessi punti a ogni membro).
     idemKey: es. "indovina-chi-round-3" — seconda chiamata = doppione, nessun effetto. */
  async function award(db, { names, points = 0, shots = 0, gioco = '', idemKey = '', tipo = 'assegnazione' } = {}) {
    const list = cleanNames(names);
    if (!db || !list.length || (!points && !shots)) return { ok: false, reason: 'vuoto' };
    const gruppo = safeKey(idemKey) || ('g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7));
    if (idemKey && !(await claim(db, idemKey, { gioco, points, shots, names: list })))
      return { ok: false, duplicate: true, gruppo };
    for (const n of list) await applyOne(db, n, points, shots, gioco, gruppo, tipo);
    return { ok: true, gruppo, names: list };
  }
  async function undoLast(db) {
    const snap = await db.ref('serata/eventi').limitToLast(80).once('value');
    const events = Object.values(snap.val() || {}).filter(e => e && e.gruppo && e.tipo !== 'annullamento');
    if (!events.length) return { ok: false, reason: 'nessun evento annullabile' };
    const annSnap = await db.ref('serata/annullati').once('value');
    const annullati = annSnap.val() || {};
    const gruppi = [...new Set(events.map(e => e.gruppo))].reverse();
    const gruppo = gruppi.find(g => !annullati[g]);
    if (!gruppo) return { ok: false, reason: 'tutto già annullato' };
    const mine = events.filter(e => e.gruppo === gruppo);
    const claimed = await claim(db, 'annulla-' + gruppo, { gioco: 'Annullamento' });
    if (!claimed) return { ok: false, duplicate: true };
    for (const e of mine) await applyOne(db, e.name, -(e.points || 0), -(e.shots || 0), 'Annullato: ' + (e.gioco || ''), 'annulla-' + gruppo, 'annullamento');
    await db.ref('serata/annullati/' + safeKey(gruppo)).set({ t: Date.now() });
    return { ok: true, gruppo, names: mine.map(e => e.name) };
  }
  /* Solo punti/shot: nomi preservati, sessioni giochi e contenuti intatti. */
  async function resetPuntiShot(db) {
    const snap = await db.ref('serata/giocatori').once('value');
    const people = snap.val() || {};
    const updates = {};
    Object.entries(people).forEach(([k, p]) => { updates['serata/giocatori/' + k] = { name: (p && p.name) || k, points: 0, shots: 0 }; });
    updates['serata/eventi'] = null;
    updates['serata/assegnazioni'] = null;
    updates['serata/annullati'] = null;
    await db.ref().update(updates);
    return { ok: true, persone: Object.keys(people).length };
  }

  const api = { key, cleanNames, ranking, topTie, award, undoLast, resetPuntiShot };
  root.PuntiShot = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
