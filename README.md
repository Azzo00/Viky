# 🐸 Rana Laurea — Sito Festa di Laurea Victoria Rozhko

Sito interattivo per la festa di laurea di Victoria "Rana" Rozhko — Economia e Marketing Internazionale, Unimore 2025.

## 📁 Struttura del progetto

```
├── index.html                   ← Pagina principale
├── .github/workflows/deploy.yml ← Pubblicazione automatica su GitHub Pages
└── games/
    ├── slot.html                ← 🎰 Slot Machine della Laurea
    ├── grafici.html             ← 📊 Grafici Assurdi
    ├── paese.html               ← 🌍 Marketing Internazionale (quiz)
    ├── asta.html                ← 🏦 Asta Alcolica — schermo conduttore
    │   ├── asta-giocatori.html  ←    pagina per i telefoni dei giocatori
    │   ├── asta-victoria.html   ←    pagina di Victoria (giudica le prove)
    │   └── asta-proiettore.html ←    schermo per il proiettore
    ├── roulette.html            ← 🎲 Roulette degli Shot
    ├── avanti.html              ← 🎤 Avanti Magistrale
    ├── taboo.html               ← 🃏 Taboo — schermo conduttore
    │   ├── taboo-proiettore.html←    finestra da mandare sul proiettore
    │   └── media/taboo/         ←    foto/video della galleria
    ├── dado.html                ← 🎲 Dado delle Conseguenze
    ├── verdetto.html            ← ⚖️ Verdetto della Giuria — schermo conduttore
    │   ├── verdetto-giocatori.html ← voto dei giocatori
    │   ├── verdetto-victoria.html  ← risposta di Victoria
    │   └── verdetto-proiettore.html← schermo per il proiettore
    ├── chi-lha-detto.html       ← 💬 Chi l'ha detto?
    ├── quiz.html                ← 🔔 Quiz a Squadre — conduttore/proiettore
    │   └── quiz-buzzer.html     ←    buzzer sui telefoni
    ├── sfida.html               ← 🃏 Pesca la Sfida
    ├── classifica.html          ← 🏆 Classifica della serata (shot e punti da tutti i giochi)
    ├── bacheca.html             ← 🖼️ Messaggi e foto (home + album), in diretta sul proiettore
    ├── gioca.html               ← 📱 Ingresso unico dei giocatori: nome una volta, poi segue il gioco in corso
    ├── chi-lha-detto-voto.html  ← 💬 Voto dal telefono per "Chi l'ha detto?"
    ├── foto.html                ← 📷 Scatta e condividi: foto illimitate dal telefono (album)
    ├── moderazione.html         ← 🛡️ Nascondi/elimina messaggi e foto (codice in cima allo script)
    ├── invitati.html            ← 🎟️ Carica il CSV degli ospiti di Luma: i nomi compaiono in gioca.html
    ├── finale.html              ← 🎓 Gran finale: premi, classifica e foto della serata
    ├── premi.html               ← 🏅 Premi votati dagli invitati (proiettore)
    │   └── premi-voto.html      ←    voto dal telefono
    ├── dedica.html              ← 💌 Dedica dal telefono (va a schermo dopo l'approvazione)
    ├── controllo.html           ← ✅ Prova generale: controlla che sia tutto pronto
    ├── regia.html               ← 🎛️ Telecomando: sceglie cosa mostra lo schermo
    ├── schermo.html             ← 📽️ Pagina da aprire sul PC del proiettore
    ├── copertina.html           ← 📰 Copertina Vintage (extra, non linkata dalla home)
    └── shared/                  ← stile comune, utilità (suoni, Rana, QR, classifica), config Firebase
```

Le parti in tempo reale (Asta, Verdetto, Quiz, messaggi e foto della home, classifica, regia)
usano **Firebase Realtime Database** (progetto `verdetto-rana`). Le regole di accesso sono in
`firebase-rules.json`: vanno incollate in Firebase Console → Realtime Database → Regole.

### Come si usa alla festa
1. Iscrizioni e ingresso con **Luma** (all'ingresso si usa la sua app gratuita per il check-in).
   Prima della festa scarica il CSV degli ospiti da Luma e caricalo in `games/invitati.html`
   (stesso codice della Moderazione): si salvano solo i nomi, non email né telefoni.
2. Sul PC del proiettore apri `games/schermo.html` e premi **Avvia a schermo intero**.
3. Dal telefono del conduttore apri `games/regia.html` e scegli cosa proiettare.
4. All'inizio gli invitati inquadrano **una volta sola** il QR della home (`games/gioca.html`) e toccano
   il proprio nome nella lista degli invitati (o lo scrivono, se non ci sono): il telefono passa da solo
   al gioco in corso (Asta, Verdetto, Quiz, Chi l'ha detto?) quando il conduttore lo avvia o lo proietta
   dalla Regia. La Regia mostra chi è connesso.
5. Shot e punti dei giochi con i nomi finiscono nella **Classifica**, correggibile a mano.
6. Gli invitati mandano foto da `games/foto.html` (QR sulla Bacheca); da `games/moderazione.html`
   si nasconde ciò che non va. A fine serata, dalla Regia, **Gran Finale**.

---

## 📖 Guida pagina per pagina

Legenda: **👤 conduttore** · **📽️ proiettore** · **📱 telefoni degli invitati** · **🎓 Victoria**.
Il codice per le pagine riservate (Moderazione, Invitati) è `2025` (`const PIN` in cima allo script).

### Prima e durante la festa: le pagine di servizio

**🎛️ `regia.html` — Telecomando** (👤 dal telefono; tile "Regia" nella home)
- **📋 Scaletta della serata** (in cima): il momento in corso con il tempo trascorso (arancione se sfori), **il tuo copione**
  (cosa dire a voce, solo sul tuo telefono) e **▶ Avvia** che passa al momento successivo: cambia proiettore e telefoni,
  fa partire la sigla del gioco, la scritta o il gong. Con la pagina Premi a schermo compaiono i comandi 🗳️ Apri voti,
  🏆 Chiudi e rivela, Prossimo premio → (li esegue il PC del proiettore).
  - **Promemoria**: pausa in corso, "tra X' la rivelazione dei Premi", voti dei Premi non aperti, dediche da approvare.
  - **☕ Pausa 5'/10'/15'**: schermata di pausa sul proiettore col conto alla rovescia e il prossimo momento; "Togli" la chiude.
  - **📰 Striscia in basso**: accende/spegne la striscia "In diretta" sul proiettore.
  - **✨ Red carpet**: annuncia sul proiettore chi entra da Gioca. Si accende da solo nel momento "Arrivi e aperitivo"
    (casella "Red carpet" nell'editor di ogni momento) e si spegne passando a un momento senza.
  - **Tutta la scaletta · modifica**: ▲▼ sposta, ⏭ salta, ✕ toglie; tocca un momento per cambiare icona, titolo, minuti,
    pagina sul proiettore, pagina sui telefoni, sigla, gong, pausa, scritta all'avvio e copione (Salva), oppure "▶ Vai qui".
    "+ Aggiungi" inserisce un momento (anche una ☕ Pausa) subito dopo quello in corso. "↺ Ripristina" torna a quella predefinita.
  - La scaletta è salvata su Firebase (`regia/scaletta`): la ritrovi da qualsiasi telefono. Quella predefinita è `DEFAULT_STEPS`,
    le sigle dei giochi sono in `SIGLE` (entrambe in `regia.html`).
- Dice cosa c'è ora sul proiettore e cosa sui telefoni, e mostra **📱 Giocatori connessi (N)** con i nomi.
- **Cosa mostrare**: tocchi una tile e il proiettore cambia pagina. Alcune tile spostano anche i telefoni sul gioco giusto:

  | Tile | Sul proiettore | Sui telefoni |
  |---|---|---|
  | 🐸 Home | sito della laurea | attesa |
  | 🎓 Gran Finale | `finale.html` | attesa |
  | 🏅 Premi della serata | `premi.html` | voto dei premi |
  | 🖼️ Bacheca | `bacheca.html` | 📷 manda foto |
  | 🏆 Classifica | `classifica.html?big` | — |
  | 🏦 Asta | `asta-proiettore.html` | asta |
  | ⚖️ Verdetto | `verdetto-proiettore.html` | verdetto |
  | 🔔 Quiz | `quiz.html` | buzzer |
  | 🃏 Taboo | `taboo-proiettore.html` | — |
  | 💬 Chi l'ha detto? | `chi-lha-detto.html` | voto |
  | Sfida, Slot, Roulette, Dado, Avanti, Grafici, Marketing, Copertina | la pagina del gioco | — |

- **Effetti sullo schermo**: 🎉 Coriandoli, 🔔 Gong, 🔨 Martello, 📣 Sirena.
- **Scritta sullo schermo**: fino a 80 caratteri, resta in alto per 6 secondi.
- **🎉 Data e ora della festa**: salvata qui, fa comparire il conto alla rovescia sulla home
  ("Alla festa mancano…"); all'ora indicata diventa "🎉 Ci siamo!" e sparisce 8 ore dopo. Svuota il campo e Salva per toglierlo.
- Link a Schermo, Moderazione, Invitati e **✅ Prova generale** nel testo d'aiuto.
- I giochi "a schermo unico" (Chi l'ha detto, Sfida, Slot, Dado…) si giocano col mouse sul PC del proiettore.
  Asta, Verdetto e Taboo si comandano dalla loro pagina del conduttore; il Quiz proiettato è la pagina del conduttore stessa.

**📽️ `schermo.html` — PC del proiettore**
- Premi **Avvia a schermo intero** (sblocca anche l'audio). Parte con la Bacheca.
- Poi segue da sola la Regia: cambia pagina, mostra coriandoli, suoni, scritte e le **dediche** approvate (9 secondi a tutto schermo).
- Segnala di essere collegato (`regia/schermoOnline`): la Prova generale lo vede.
- **Sigla d'apertura**: avviando un gioco dalla scaletta compaiono per 5 secondi titolo e 3 regole a tutto schermo.
- **Pausa**: rana che balla, "si riparte tra 4:59" e il prossimo momento.
- **Striscia "In diretta"** in basso: momento attuale, prime 3 in classifica, ultima dedica mostrata, prossimo momento.
- **Colori della serata**: un velo leggero passa dall'oro dell'aperitivo al rosa, al viola e al blu della notte man mano che avanza la scaletta.
- **✨ Red carpet**: quando un invitato entra, sale un biglietto dorato con la sua rana, il nome e "è qui alla festa!",
  con i flash dei fotografi. Chi arriva insieme si mette in coda; ognuno viene annunciato una volta sola.
- **La rana del proiettore** (in basso a sinistra; le pagine proiettate non mostrano la loro): balla coi coriandoli, si copre
  gli occhi al Taboo, è triste a tempo scaduto, applaude a ogni premio rivelato.

**✅ `controllo.html` — Prova generale** (👤; link nella Regia) — da aprire il giorno prima e un'ora prima.
- Controlla da sola: database collegato e velocità, **regole di Firebase** per tutte le sezioni (se manca qualcosa dice di reincollarle),
  proiettore collegato, telefoni connessi, lista invitati, data della festa, classifica vuota, dediche in attesa, premi non ancora avviati.
- Pulsanti di prova: audio, vibrazione, animazione, coriandoli sul proiettore.
- Verde = tutto pronto; ⚠️ = da guardare; ❌ = da sistemare.

**💌 `dedica.html` — Dediche sullo schermo** (📱 dal menu di Gioca)
- L'invitato scrive nome e dedica (max 140 caratteri). **Non va subito a schermo**: arriva nella Moderazione, scheda 💌 Dediche.
- Lì il conduttore preme **📽️ Mostra** e la dedica compare in grande sul proiettore; ✕ la elimina.
- Sul telefono l'invitato vede "in attesa" oppure "✓ mostrata sullo schermo".

**🏅 `premi.html` — Premi della serata** (📽️ col mouse, tile nella Regia) + `premi-voto.html` (📱)
- La tile della Regia porta i telefoni sulla votazione. **🗳️ Apri le votazioni** → ognuno, per ogni premio, sceglie una persona
  dalla lista invitati + connessi (o scrive un nome). Si può cambiare voto fino alla rivelazione; a schermo si vede solo quanti hanno votato.
- **🏆 Chiudi e rivela**: un premio alla volta con vincitore e podio dei voti (in caso di pari merito vincono tutti, "A & B").
  Alla fine il riepilogo; i vincitori compaiono anche nel **Gran Finale**. "↺ Ricomincia" cancella voti e risultati.
- Tastiera: Spazio/Invio = passo successivo. Categorie nella costante `CATS` di `premi.html` (6).

**🎟️ `invitati.html` — Lista invitati da Luma** (👤; link nella Regia; codice)
1. Su Luma: evento → Ospiti → **Scarica CSV**, poi scegli il file qui.
   - Si salvano **solo i nomi** degli iscritti approvati: email e telefoni non vengono caricati.
   - Si può ricaricare quando vuoi: i nuovi si aggiungono, chi ha disdetto sparisce, quelli aggiunti a mano restano.
2. **Aggiungi a mano** chi arriva senza iscrizione.
3. Lista con etichette "a mano", "✓ entrato" (check-in fatto su Luma al momento dell'export), "📱 connesso".
   ✕ toglie una persona, "Svuota tutta la lista" cancella tutto.
- All'ingresso si usa l'**app di Luma** per il check-in: il QR del Wallet è leggibile solo da Luma.

**📱 `gioca.html` — Ingresso unico dei giocatori** (📱; QR sulla home proiettata e nei giochi)
- La prima volta ognuno **tocca il proprio nome** nella lista invitati (con ricerca), oppure "Non trovi il tuo nome? Scrivilo tu".
  Un nome già preso da un altro telefono connesso è segnato "già dentro".
- Poi il telefono **passa da solo** al gioco che il conduttore avvia o proietta (Asta, Verdetto, Quiz, Chi l'ha detto?, Foto).
- **☰ Menu**: torna al gioco in corso, manda foto, entra a mano in un gioco, cambia nome.
- Il pallino in alto è verde se connesso, rosso se no. Lo schermo del telefono resta acceso.

**🛡️ `moderazione.html`** (👤; link nella Regia; codice)
- 💌 Messaggi: **Nascondi / Rimetti** (non si cancellano).
- 📷 Album: Nascondi / Rimetti, oppure **Elimina** per sempre.
- 🖼️ Foto della home: **Togli** svuota il riquadro.
- Ciò che nascondi sparisce subito da home, Bacheca e Gran Finale.

**🏆 `classifica.html` — Classifica della serata** (home; dalla Regia in versione grande)
- Raccoglie shot 🥂 e punti ⭐ dai giochi con i nomi (vedi tabella sotto) e mostra gli ultimi 12 eventi.
- Ordina per shot o per punti; "📽️ Vista proiettore" per i caratteri grandi.
- Pulsanti 🥂+ 🥂− ⭐+ ⭐− per correggere a mano, "Aggiungi una persona", **Azzera classifica** (con conferma).

**🖼️ `bacheca.html` — Bacheca** (📽️)
- Messaggi, foto dell'album e foto della home appaiono come foglietti e polaroid.
- Ciò che arriva di nuovo compare subito; poi ruota un elemento ogni 5 secondi, al massimo 9 sul muro (`MAX_ON_WALL`).
- Due QR: "📷 Manda foto" (→ `foto.html`) e "💌 Lascia un messaggio" (→ home).

**📷 `foto.html` — Scatta e condividi** (📱)
- Nome facoltativo, poi **Scatta una foto** o **Scegli dalla galleria** (anche più foto insieme). Nessun limite di numero.
- Le foto vengono ridotte (max 1000 px) e finiscono nell'album, in Bacheca e nel Gran Finale.

**🎓 `finale.html` — Gran Finale** (📽️ dalla Regia; parte da solo)
1. Apertura → 2. **Fegato d'acciaio** (più shot) → 3. **Cervellone** (più punti) →
4. **Quasi sobrio/a** (meno shot, se ci sono almeno 2 bevitori) → 5. Classifica top 10 →
6. **I ricordi** (ultime 40 foto) → 7. Chiusura "Dottoressa Rozhko" con coriandoli.
- Comandi ◀ / Pausa / ▶, oppure frecce e Spazio.

**🐸 `index.html` — Home**
- Ticker, titolo, statistiche animate, carriera di Rana, carosello (copertina, **6 riquadri foto**, **messaggi**), fatti di marketing,
  elenco giochi, pulsante "🎉 Festeggia!".
- Foto: chiunque tocca un riquadro e carica una foto (salvata su Firebase, la vedono tutti).
- Messaggi: "+ Aggiungi il tuo messaggio" (nome + testo), compaiono in diretta.
- Sul proiettore (schermo grande con mouse) compare in basso a destra il **QR "📱 Si gioca!"** verso `gioca.html`; ✕ per chiuderlo.

### I giochi

**🏦 Asta Alcolica** — `asta.html` (👤) + `asta-giocatori.html` (📱) + `asta-victoria.html` (🎓) + `asta-proiettore.html` (📽️)
- Ogni giocatore parte con dei token (predefinito 50). A ogni lotto (prova) tutti puntano di nascosto dal telefono.
- **🔨 Rivela**: tutti perdono i token puntati; chi ha puntato **meno** deve fare la prova (pari merito = tutti).
- Victoria, dal suo telefono, giudica: ✅ supera la prova / 🥂 beve. Chi beve prende **+1 shot** in classifica.
- Lotti nella costante `DEFAULT_ITEMS` (7 prove); "+ Nuovo Lotto" ne aggiunge al volo. "Salta lotto" non dà shot.
- QR di Victoria nella pagina del conduttore.

**⚖️ Verdetto della Giuria** — `verdetto.html` (👤) + `verdetto-giocatori.html` (📱) + `verdetto-victoria.html` (🎓) + `verdetto-proiettore.html` (📽️)
- Appare una frase su Victoria; la giuria vota **VERO / FALSO** dal telefono, Victoria risponde dal suo.
- **⚖️ Rivela** (serve la risposta di Victoria e almeno un voto): chi ha indovinato **+1 punto**, chi ha sbagliato **+1 shot**.
- Frasi nella costante `SENTENCES` (20), mescolate a ogni partita.

**🔔 Quiz a Squadre** — `quiz.html` (👤 + 📽️) + `quiz-buzzer.html` (📱)
- Da 2 a 4 squadre (nomi modificabili). "Apri la lobby" → i giocatori scelgono la squadra dal telefono.
- Domanda a schermo, chi preme **BUZZ** per primo risponde a voce. ✓ Giusta = +1 alla squadra e **+1 punto**;
  ✗ Sbagliata = **+1 shot** e il buzz si riapre per gli altri.
- "👁 Tieni premuto: risposta" la mostra solo al conduttore. +/− per correggere i punteggi. Podio finale.
- Domande nella costante `QUESTIONS` (16). Se la pagina si ricarica, "↻ Riprendi partita".

**💬 Chi l'ha detto?** — `chi-lha-detto.html` (📽️, col mouse) + `chi-lha-detto-voto.html` (📱)
- Appare una frase: l'ha detta Victoria, un professore, Kotler, il fidanzato o le amiche?
- Ognuno vota dal telefono (può cambiare fino alla rivelazione); a schermo si vede solo quanti hanno votato.
- **🔍 Rivela**: sotto ogni opzione compaiono i nomi di chi l'ha votata (verdi sulla giusta, rossi sulle sbagliate).
  Giusto **+1 punto**, sbagliato **+1 shot**.
- Regola: chi vota "Victoria" 3 volte di fila e sbaglia **beve doppio** (+2 shot); i nomi compaiono nella rivelazione.
- Il contatore in alto mostra a che frase si è (es. 3/20).
- Frasi nella costante `QUOTES` (21). Tastiera: Spazio/Invio = rivela, poi prossima.

**🃏 Taboo** — `taboo.html` (👤) + `taboo-proiettore.html` (📽️)
- Si fa indovinare la parola senza dire le 5 parole vietate. Secondi per carta: predefinito 45.
- ✓ Indovinato (+1 punto alla partita), ↷ Salta, ✕ Taboo! (+2 shot), tempo scaduto (+1 shot).
- Il proiettore mostra parola, vietate, timer, punti e shot in diretta.
- **Galleria 🖼️**: foto/video da proiettare (`MEDIA_ITEMS`, istruzioni in `games/media/taboo/README.md`) — ancora vuota.
- Campo **"Chi descrive adesso?"** (suggerisce i nomi di invitati e giocatori): il nome compare sul proiettore e va in classifica —
  indovinato **+1 punto**, Taboo **+2 shot**, tempo scaduto **+1 shot**. Lasciato vuoto, non scrive in classifica.
- Carte nella costante `CARDS` (30).

**🃏 Pesca la Sfida** — `sfida.html` (📽️, col mouse)
- Carte di 5 tipi: prova, verità, tutti, salvo, regola (la regola resta in vigore a schermo).
- "Gioca a turni" con i nomi oppure "Senza nomi". "🥂 Ha bevuto" scrive gli shot in classifica.
- Tastiera: Spazio = pesca, N = prossimo giocatore. Carte nella costante `CARDS` (30).

**🎤 Avanti Magistrale** — `avanti.html` (un giocatore alla volta)
- Si va avanti **solo sbagliando** la risposta; se rispondi giusto bevi e ricominci da capo. Tempo predefinito 2 minuti.
- Domande nella costante `QUESTIONS` (25).

**🎲 Roulette degli Shot** — `roulette.html`
- Nomi uno per riga, bicchierini totali (predefinito 8) e veri (predefinito 2). Si gira a turno.

**🎲 Dado delle Conseguenze** — `dado.html`
- Nomi uno per riga; 6 facce: 1 shot, 2 shot, 3 shot + prova, sfida, tutti bevono, salvato.

**🎰 Slot Machine** — `slot.html`
- Puntata ×1/×2/×3; tre uguali = jackpot "110 e lode", due uguali = bevi. Solo per divertimento, niente classifica.

**📊 Grafici Assurdi** — `grafici.html` · **🌍 Marketing Internazionale** — `paese.html` (quiz di 7 domande) ·
**📰 Copertina** — `copertina.html` (rivista "RANA", solo dalla Regia).

**🐸 La rana personale** (📱 in Gioca)
- Dopo il nome ognuno sceglie la sua rana: 8 colori e 8 accessori (occhiali, cappellino, corona, fiocco, tocco, papillon,
  cuffie, fiore). Si cambia dal menu toccando la rana in alto. Chi non sceglie ha una rana di un colore fisso legato al nome.
- Compare accanto al nome in classifica, nella Regia, nei voti di Chi l'ha detto, nei Premi, nel red carpet e nel Gran Finale.
- Disegno, colori e accessori sono in `Rana` dentro `shared/common.js`; i dati in `regia/rane/{id}`.

**🎓 Gran Finale — riepilogo della serata**
- Dopo i premi: "La serata in numeri", schermate a tinta piena con numeri che scorrono (foto, dediche e messaggi, shot,
  risposte giuste, voti ai premi, persone in gioco), l'ora del primo shot con chi l'ha bevuto e chi è stato sempre in gioco.
  I numeri a zero vengono saltati. Poi il podio dei protagonisti con le loro rane, la classifica e le foto.

### Cosa finisce in Classifica

| Gioco | ⭐ Punti | 🥂 Shot |
|---|---|---|
| Asta | — | +1 a chi Victoria fa bere |
| Verdetto | +1 a chi indovina | +1 a chi sbaglia |
| Quiz | +1 a chi risponde giusto | +1 a chi sbaglia |
| Chi l'ha detto? | +1 a chi indovina | +1 a chi sbaglia |
| Pesca la Sfida | — | gli shot della carta, con "🥂 Ha bevuto" |
| Taboo | +1 a chi descrive, se indovinano | +2 con Taboo, +1 a tempo scaduto |
| Avanti Magistrale | la serie migliore del giocatore | gli shot bevuti nella partita |
| Roulette, Dado | — | gli shot usciti |
| Correzioni manuali | dalla pagina Classifica | dalla pagina Classifica |

Slot, Grafici, Marketing, Copertina e Premi non usano la classifica.

### Dove si cambiano i contenuti

| Cosa | File | Dove |
|---|---|---|
| Codice conduttore | `moderazione.html`, `invitati.html` | `const PIN` |
| Prove dell'Asta | `asta.html` | `DEFAULT_ITEMS` |
| Frasi del Verdetto | `verdetto.html` | `SENTENCES` |
| Domande del Quiz e squadre | `quiz.html` | `QUESTIONS`, `DEFAULT_TEAMS` |
| Frasi di Chi l'ha detto | `chi-lha-detto.html` | `QUOTES`, `OPTIONS` |
| Carte e galleria Taboo | `taboo.html` | `CARDS`, `MEDIA_ITEMS` |
| Carte della Sfida | `sfida.html` | `CARDS` |
| Domande di Avanti | `avanti.html` | `QUESTIONS` |
| Categorie dei premi | `premi.html` | `CATS` |
| Messaggi fissi della home | `index.html` | `#messagesGrid` |

### Dati su Firebase (Realtime Database `verdetto-rana`)

| Percorso | Cosa contiene |
|---|---|
| `asta`, `verdetto`, `quiz`, `taboo`, `chi` | stato dei singoli giochi |
| `regia/schermo`, `regia/fx` | cosa mostra il proiettore ed effetti (anche le dediche) |
| `regia/festa`, `regia/schermoOnline` | data della festa, proiettore collegato |
| `regia/scaletta`, `regia/pausa`, `regia/ticker` | scaletta, pausa in corso, striscia in basso |
| `regia/rane`, `regia/redcarpet` | rane personali degli invitati, red carpet acceso |
| `premi/cmd` | comandi dei Premi mandati dalla Regia |
| `premi` | stato, voti e vincitori dei premi |
| `dediche` | dediche dai telefoni (nome ≤ 40, testo ≤ 140) |
| `regia/telefoni`, `regia/giocatori` | gioco sui telefoni e chi è connesso |
| `serata/giocatori`, `serata/eventi` | classifica |
| `messaggi`, `foto/0-5`, `album` | messaggi, foto della home, album |
| `moderazione` | contenuti nascosti |
| `invitati` | nomi della lista Luma |

Le regole sono in `firebase-rules.json` e si incollano a mano in Firebase Console → Realtime Database → Regole
(dopo ogni modifica al file). Per pulire dopo le prove: Azzera classifica, "Nuova partita" nei giochi, Svuota lista invitati, "Ricomincia" nei Premi.
Le foto si scaricano tutte insieme dalla Moderazione → Album → **⬇️ Scarica tutte le foto** (file .zip con album e foto della home).

### Consigli pratici
- Dopo una pubblicazione il browser può tenere la versione vecchia per ~10 minuti: apri le pagine con un po' di anticipo e ricarica.
- I file comuni sono richiamati con un numero di versione (`shared/common.js?v=2612c`): se modifichi `common.js`,
  `style.css` o `firebase.js`, cambia quel numero in tutte le pagine, così i telefoni scaricano subito la versione nuova.
- **Effetti grafici** (in `shared/style.css` e `shared/common.js`): passaggi animati tra le pagine, rimbalzo e vibrazione dei pulsanti,
  rana animata, schede che si inclinano, comparse allo scorrimento (`data-reveal`, `data-stagger`), numeri che rotolano (`Fx.count`),
  classifica che si riordina (`Fx.flip`), coriandoli (`Fx.confetti`), momenti a tutto schermo (`Moment.show`, `Moment.countdown`).
  Chi ha attivato "riduci movimento" sul telefono vede tutto fermo.
- Le pagine vanno aperte dal sito (https://azzo00.github.io/Viky/), non facendo doppio clic sui file: da file locale Firebase non funziona.
- Gli strumenti comuni (suoni, rana, QR, classifica, identità del giocatore) sono in `games/shared/common.js`.

---

## 🚀 Pubblicazione

Ogni push su `main` viene pubblicato automaticamente su GitHub Pages
(il repository pubblica dal branch `main`; c'è anche il workflow `.github/workflows/deploy.yml`).

---

## 🔧 Personalizzare le foto

Nella pagina principale (`index.html`) ci sono 6 riquadri foto cliccabili.
Durante la festa, chiunque può cliccare su un riquadro e caricare una foto dal proprio dispositivo:
la foto viene ridotta e salvata su Firebase (`foto/0`…`foto/5`), quindi la vedono tutti e resta.

Se vuoi mettere foto già pronte prima della festa:
1. Metti le immagini nella cartella del progetto (es. `foto1.jpg`)
2. Nel codice di `index.html`, cerca `img id="img-0"` e cambia `src=""` con `src="foto1.jpg"`

## 💌 Messaggi degli amici

I messaggi lasciati dalla home vengono salvati su Firebase (`messaggi/`) e compaiono in diretta
su tutti i telefoni e sulla Bacheca. I tre messaggi fissi sono nell'HTML di `index.html` (sezione `messagesGrid`).

---

## 🐸 Buona festa!

*"Tipo… ce l'ho fatta. Tipo."* — Victoria Rozhko, Dott.ssa in Economia e Marketing Internazionale
