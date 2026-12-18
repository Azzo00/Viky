/* Riparti dalla home quando si riaprono Schermo/Regia dopo aver chiuso tutto.
 *
 * Come distingue i casi:
 * - sessionStorage sopravvive al reload della stessa scheda, ma non alla
 *   chiusura della finestra: se il marker c'è, è un reload e non si tocca nulla.
 * - Le finestre Schermo/Regia attive si registrano in regia/presenzaControllo
 *   (rimosse alla chiusura / onDisconnect). Se una nuova sessione trova la
 *   presenza vuota, vuol dire che erano state chiuse tutte: la prima finestra
 *   che la reclama in transazione rimette la proiezione sulla home, le altre
 *   trovano la presenza occupata e non riscrivono nulla.
 * - Si resetta solo la navigazione (pagina proiettata, telefoni in attesa,
 *   pausa/effetti): scaletta (il segno "adesso"), partite, voti e classifica
 *   restano. Per ricominciare la scaletta c'è il pulsante apposito in Regia.
 */
(function (root) {
  'use strict';
  var HOME = '../';
  var MARKER = 'vikyControlloSessione';
  var PRESENCE = 'regia/presenzaControllo';
  var STALE_MS = 25000;

  function claimPresence(map, id, role, now, isReload) {
    var next = {};
    Object.keys(map || {}).forEach(function (key) {
      var entry = map[key];
      if (key !== id && entry && now - (+entry.lastSeen || 0) <= STALE_MS) next[key] = entry;
    });
    var reset = !isReload && Object.keys(next).length === 0;
    next[id] = { role: role || 'controllo', startedAt: (map && map[id] && map[id].startedAt) || now, lastSeen: now };
    return { map: next, reset: reset };
  }

  function makeId() {
    return 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  function create(deps) {
    deps = deps || {};
    var db = deps.db;
    var storage = deps.storage;
    var role = deps.role || 'controllo';
    var now = deps.now || function () { return Date.now(); };
    var setTimer = deps.setInterval || (typeof setInterval !== 'undefined' ? setInterval : null);
    var clearTimer = deps.clearInterval || (typeof clearInterval !== 'undefined' ? clearInterval : null);
    var channel = deps.channel || null;
    var id = null;
    var isReload = false;
    var heartbeat = null;
    var resetDone = false;

    function readMarker() {
      try { return storage && storage.getItem(MARKER); } catch (e) { return null; }
    }
    function writeMarker(value) {
      try { if (storage) storage.setItem(MARKER, value); } catch (e) {}
    }

    /* Una scheda duplicata eredita sessionStorage: se l'originale risponde al
       ping, questa è una finestra nuova (con un suo id), non un reload. */
    function detectDuplicate(existingId) {
      return new Promise(function (resolve) {
        if (!channel || !existingId) { resolve(false); return; }
        var nonce = makeId();
        var done = false;
        var timer = setTimeout(function () { finish(false); }, 180);
        function finish(value) {
          if (done) return;
          done = true;
          clearTimeout(timer);
          if (channel.removeEventListener) channel.removeEventListener('message', onMessage);
          resolve(value);
        }
        function onMessage(event) {
          var data = event && event.data;
          if (data && data.type === 'pong' && data.id === existingId && data.nonce === nonce) finish(true);
        }
        if (channel.addEventListener) channel.addEventListener('message', onMessage);
        else channel.onmessage = onMessage;
        try { channel.postMessage({ type: 'ping', id: existingId, nonce: nonce }); }
        catch (e) { finish(false); }
      });
    }

    function answerPings() {
      if (!channel) return;
      var onMessage = function (event) {
        var data = event && event.data;
        if (data && data.type === 'ping' && data.id === id) {
          try { channel.postMessage({ type: 'pong', id: id, nonce: data.nonce }); } catch (e) {}
        }
      };
      if (channel.addEventListener) channel.addEventListener('message', onMessage);
      else channel.onmessage = onMessage;
    }

    function resetNavigation() {
      var t = now();
      var writes = [
        db.ref('regia/schermo').set({ page: HOME, t: t, ripartenza: true }),
        db.ref('regia/telefoni').set({ game: 'lobby', t: t }),
        db.ref('regia/pausa').set(null),
        db.ref('regia/redcarpet').set(null),
        db.ref('regia/fx').set(null)
      ];
      return Promise.all(writes).then(function () { resetDone = true; });
    }

    function startHeartbeat() {
      if (!setTimer || heartbeat) return;
      heartbeat = setTimer(function () {
        if (!db || !id) return;
        /* update (non set): se la presenza era stata rimossa per inattività
           prolungata, la ricrea senza decidere un nuovo reset. */
        db.ref(PRESENCE + '/' + id).update({ role: role, lastSeen: now() }).catch(function () {});
      }, 5000);
    }

    function leave() {
      if (heartbeat && clearTimer) { clearTimer(heartbeat); heartbeat = null; }
      if (db && id) db.ref(PRESENCE + '/' + id).remove().catch(function () {});
    }

    var ready = (async function () {
      var existing = readMarker();
      var duplicate = existing ? await detectDuplicate(existing) : false;
      isReload = !!existing && !duplicate;
      id = isReload ? existing : makeId();
      writeMarker(id);
      answerPings();
      if (!db) return { reset: false, home: HOME, id: id, reload: isReload };

      var decision = { reset: false };
      var presenceRef = db.ref(PRESENCE);
      await presenceRef.transaction(function (map) {
        decision = claimPresence(map, id, role, now(), isReload);
        return decision.map;
      });
      var mine = db.ref(PRESENCE + '/' + id);
      if (mine.onDisconnect) mine.onDisconnect().remove();
      startHeartbeat();
      if (decision.reset) await resetNavigation();
      return { reset: decision.reset, home: HOME, id: id, reload: isReload };
    })().catch(function () {
      /* Se Firebase non risponde non blocchiamo la festa: nessun reset,
         Schermo/Regia proseguono con lo stato corrente. */
      return { reset: false, home: HOME, id: id, reload: isReload, error: true };
    });

    return {
      HOME: HOME,
      ready: ready,
      leave: leave,
      get id() { return id; },
      get resetDone() { return resetDone; }
    };
  }

  var api = { HOME: HOME, claimPresence: claimPresence, create: create };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root || !root.document) return;

  var script = root.document.currentScript;
  var channel = null;
  try { if (root.BroadcastChannel) channel = new root.BroadcastChannel('viky-riparti-home'); } catch (e) {}
  var instance = create({
    db: root.db,
    storage: root.sessionStorage,
    role: (script && script.dataset && script.dataset.role) || 'controllo',
    channel: channel
  });
  root.RipartiHome = instance;
  root.addEventListener('pagehide', function () { instance.leave(); });
  root.addEventListener('pageshow', function (event) {
    /* Rientro da bfcache: la presenza era stata tolta al pagehide, rimettila
       senza decidere un reset (è la stessa sessione). */
    if (event.persisted && root.db && instance.id) {
      var mine = root.db.ref(PRESENCE + '/' + instance.id);
      mine.update({ role: (script && script.dataset && script.dataset.role) || 'controllo', lastSeen: Date.now() }).catch(function () {});
      if (mine.onDisconnect) mine.onDisconnect().remove();
    }
  });
})(typeof window !== 'undefined' ? window : null);
