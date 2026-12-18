/* Azzera le sessioni dei giochi prima della festa.
 *
 * Tocca solo stati di partita/prova: lotti, carte, domande, buzzer, voti di
 * sessione, turni e risultati provvisori. Non cancella contenuti o dati della
 * serata: foto, messaggi, dediche, moderazione, invitati, nomi dei Premi,
 * scaletta personalizzata, classifica punti/shot, data della festa,
 * giocatori connessi e rane personali restano intatti.
 *
 * Slot, Roulette, Dado, Avanti, Sfida, Grafici e Paese non hanno stato di
 * partita su Firebase: tornando in home e riaprendoli ripartono puliti.
 */
(function (root) {
  'use strict';

  var RESET_LABELS = [
    'Asta: giocatori registrati, offerte, verdetti e lotto corrente',
    'Taboo: carta, parola, media, iscritti e punteggio della partita',
    'Quiz: squadre azzerate nei punti, giocatori, risposte e domanda corrente',
    'Verdetto: giurati, voti e frase corrente',
    "Chi l'ha detto?: voti e citazione corrente",
    'Indovina Chi: giocatori, domande, turno, indovinello e rivelazione',
    'Premi: stato, voti e risultati della sessione (i nomi votabili restano)',
    'Proiettore in home, telefoni in attesa, scaletta non iniziata, pausa ed effetti spenti',
    'Giochi locali (Slot, Roulette, Dado, Avanti, Sfida, Grafici, Paese): ripartono puliti riaprendoli'
  ];

  var PRESERVED_LABELS = [
    'Foto, messaggi, dediche e moderazione',
    'Invitati e giocatori connessi, con le loro rane',
    'Classifica della serata: punti e shot non vengono azzerati',
    'Momenti della scaletta (si riparte dal primo) e data/ora della festa',
    'Nomi votabili dei Premi',
    'Configurazione di Indovina Chi: quadro, facce e soprannomi'
  ];

  function initialIndovinaChi(round, now) {
    return {
      phase: 'attesa', round: round || 1, order: [], turnIndex: 0,
      turnId: '', turnName: '', question: null, answer: '', history: [],
      guess: null, winner: null, revealed: false, updatedAt: now
    };
  }

  function resetQuiz(current) {
    if (!current || !current.teams) return null;
    var teams = {};
    Object.keys(current.teams).forEach(function (key) {
      var team = current.teams[key] || {};
      teams[key] = { name: team.name || key, score: 0 };
    });
    return { teams: teams };
  }

  function resetScaletta(current) {
    if (!current || !Array.isArray(current.steps)) return current;
    var next = Object.assign({}, current, { cur: -1, startedAt: 0 });
    return next;
  }

  function groups(now) {
    now = now || Date.now();
    return [
      {
        id: 'navigazione', label: 'Home, telefoni e scaletta',
        run: function (db) {
          return db.ref().update({
            'regia/schermo': { page: '../', t: now, azzera: true },
            'regia/telefoni': { game: 'lobby', t: now },
            'regia/pausa': null,
            'regia/redcarpet': null,
            'regia/fx': null,
            'regia/comandi': null,
            'regia/comando': null,
            'regia/ping': null
          }).then(function () {
            return db.ref('regia/scaletta').transaction(resetScaletta);
          });
        }
      },
      {
        id: 'asta', label: 'Asta',
        run: function (db) {
          return db.ref('asta').update({
            state: null, bids: null, verdicts: null, players: null
          });
        }
      },
      {
        id: 'taboo', label: 'Taboo',
        run: function (db) {
          return db.ref('taboo').update({
            state: { phase: 'idle' }, parola: null, media: null, giocatori: null
          });
        }
      },
      {
        id: 'quiz', label: 'Quiz',
        run: function (db) {
          return db.ref('quiz').transaction(resetQuiz);
        }
      },
      {
        id: 'verdetto', label: 'Verdetto',
        run: function (db) {
          return db.ref('verdetto').update({
            state: null, votes: null, players: null
          });
        }
      },
      {
        id: 'chi', label: "Chi l'ha detto?",
        run: function (db) {
          return db.ref('chi').update({
            state: { phase: 'intro', pos: 0, total: 0 }, votes: null
          });
        }
      },
      {
        id: 'indovina-chi', label: 'Indovina Chi',
        run: function (db) {
          return db.ref('indovinaChi/state').transaction(function (current) {
            return initialIndovinaChi(((current && current.round) || 1) + 1, now);
          }).then(function () {
            return db.ref('indovinaChi/giocatori').set(null);
          });
        }
      },
      {
        id: 'premi', label: 'Premi',
        run: function (db) {
          return db.ref('premi').update({
            state: { phase: 'idle' }, votes: null, results: null, cmd: null
          });
        }
      }
    ];
  }

  /* Esegue un gruppo alla volta: se un gioco fallisce, gli altri vengono
     comunque azzerati e l'esito riporta successo/errore per ciascuno. */
  async function run(db, options) {
    if (!db || typeof db.ref !== 'function') throw new Error('Firebase non disponibile');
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
      results: results
    };
  }

  var api = {
    RESET_LABELS: RESET_LABELS,
    PRESERVED_LABELS: PRESERVED_LABELS,
    initialIndovinaChi: initialIndovinaChi,
    resetQuiz: resetQuiz,
    resetScaletta: resetScaletta,
    groups: groups,
    run: run
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AzzeraSessioni = api;
})(typeof window !== 'undefined' ? window : null);
