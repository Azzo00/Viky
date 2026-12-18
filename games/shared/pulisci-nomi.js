/* Pulizia completa nomi/rientri prima della festa.
 *
 * Elimina le identità create entrando dai telefoni e tutto ciò che le fa
 * ricomparire: memoria di rientro, presenza/lobby, rane personali e nomi in
 * classifica (con punti, shot, storico e assegnazioni). Riporta anche
 * proiettore in home e telefoni in lobby.
 *
 * Non tocca la lista ufficiale `invitati` (caricata separatamente da Luma),
 * foto, messaggi, dediche, moderazione, scaletta, nomi votabili dei Premi e
 * configurazione di Indovina Chi. Se la lista ufficiale è caricata, il QR
 * continuerà a mostrarla per scelta: non è la lista di rientro delle prove.
 */
(function (root) {
  'use strict';

  var CLEAN_LABELS = [
    'Nomi per rientrare dal QR (identità recenti)',
    'Presenza e lobby dei telefoni collegati',
    'Rane personali collegate ai nomi entrati',
    'Nomi in classifica, punti, shot, storico e assegnazioni',
    'Proiettore in home e telefoni in attesa'
  ];

  var PRESERVED_LABELS = [
    'Lista ufficiale degli invitati caricata separatamente',
    'Foto, messaggi, dediche e moderazione',
    'Momenti della scaletta e data/ora della festa',
    'Nomi votabili dei Premi',
    'Configurazione di Indovina Chi: quadro, facce e soprannomi'
  ];

  function countNames(data) {
    var ids = {};
    var names = {};
    ['identita', 'giocatori', 'rane'].forEach(function (area) {
      Object.entries((data && data[area]) || {}).forEach(function (entry) {
        ids[entry[0]] = true;
        if (entry[1] && entry[1].name) names[String(entry[1].name).trim().toLowerCase()] = true;
      });
    });
    Object.entries((data && data.classifica) || {}).forEach(function (entry) {
      if (entry[1] && entry[1].name) names[String(entry[1].name).trim().toLowerCase()] = true;
    });
    return {
      identita: Object.keys(ids).length,
      nomi: Object.keys(names).length
    };
  }

  async function snapshotCounts(db) {
    var paths = {
      identita: 'regia/identita',
      giocatori: 'regia/giocatori',
      rane: 'regia/rane',
      classifica: 'serata/giocatori'
    };
    var data = {};
    var keys = Object.keys(paths);
    for (var i = 0; i < keys.length; i++) {
      try {
        var snap = await db.ref(paths[keys[i]]).once('value');
        data[keys[i]] = snap.val() || {};
      } catch (e) {
        data[keys[i]] = {};
      }
    }
    return countNames(data);
  }

  function groups(now) {
    now = now || Date.now();
    return [
      {
        id: 'rientri', label: 'Nomi per rientrare',
        run: function (db) { return db.ref('regia/identita').set(null); }
      },
      {
        id: 'presenza', label: 'Presenza e lobby telefoni',
        run: function (db) { return db.ref('regia/giocatori').set(null); }
      },
      {
        id: 'rane', label: 'Rane personali',
        run: function (db) { return db.ref('regia/rane').set(null); }
      },
      {
        id: 'classifica', label: 'Nomi, punti e shot in classifica',
        run: function (db) {
          return db.ref('serata').update({
            giocatori: null,
            eventi: null,
            assegnazioni: null,
            annullati: null
          });
        }
      },
      {
        id: 'navigazione', label: 'Home e telefoni in attesa',
        run: function (db) {
          return db.ref().update({
            'regia/schermo': { page: '../', t: now, pulisciNomi: true },
            'regia/telefoni': { game: 'lobby', t: now }
          });
        }
      }
    ];
  }

  async function run(db, options) {
    if (!db || typeof db.ref !== 'function') throw new Error('Firebase non disponibile');
    var before = await snapshotCounts(db);
    var list = groups(options && options.now);
    var results = [];
    for (var i = 0; i < list.length; i++) {
      try {
        await list[i].run(db);
        results.push({ id: list[i].id, label: list[i].label, ok: true });
      } catch (error) {
        results.push({
          id: list[i].id, label: list[i].label, ok: false,
          error: String((error && (error.code || error.message)) || error || 'errore')
        });
      }
    }
    return {
      ok: results.every(function (r) { return r.ok; }),
      results: results,
      before: before
    };
  }

  var api = {
    CLEAN_LABELS: CLEAN_LABELS,
    PRESERVED_LABELS: PRESERVED_LABELS,
    countNames: countNames,
    groups: groups,
    run: run
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.PulisciNomi = api;
})(typeof window !== 'undefined' ? window : null);
