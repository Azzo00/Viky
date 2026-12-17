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
