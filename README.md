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
    │   └── asta-victoria.html   ←    pagina di Victoria (giudica le prove)
    ├── roulette.html            ← 🎲 Roulette degli Shot
    ├── avanti.html              ← 🎤 Avanti Magistrale
    ├── taboo.html               ← 🃏 Taboo — schermo conduttore
    │   ├── taboo-proiettore.html←    finestra da mandare sul proiettore
    │   └── media/taboo/         ←    foto/video della galleria
    ├── dado.html                ← 🎲 Dado delle Conseguenze
    ├── verdetto.html            ← ⚖️ Verdetto della Giuria — schermo conduttore
    │   ├── verdetto-giocatori.html ← voto dei giocatori
    │   └── verdetto-victoria.html  ← risposta di Victoria
    └── copertina.html           ← 📰 Copertina Vintage (extra, non linkata dalla home)
```

Asta e Verdetto si sincronizzano in tempo reale tramite **Firebase Realtime Database**
(progetto `verdetto-rana`, nodi `asta/` e `verdetto/`). Il conduttore mostra i link
da condividere con giocatori e Victoria nella schermata iniziale.

---

## 🚀 Pubblicazione

Ogni push su `main` viene pubblicato automaticamente su GitHub Pages dal workflow
`.github/workflows/deploy.yml`. In **Settings → Pages** la sorgente deve essere
impostata su **GitHub Actions**.

---

## 🔧 Personalizzare le foto

Nella pagina principale (`index.html`) ci sono 6 riquadri foto cliccabili.
Durante la festa, chiunque può cliccare su un riquadro e caricare una foto dal proprio dispositivo.

Se vuoi mettere foto già pronte prima della festa:
1. Metti le immagini nella cartella del progetto (es. `foto1.jpg`)
2. Nel codice di `index.html`, cerca `img id="img-0"` e cambia `src=""` con `src="foto1.jpg"`

## 💌 Messaggi degli amici

I messaggi aggiunti durante la festa non vengono salvati automaticamente (si resettano al refresh).
Se vuoi messaggi permanenti, aggiungili direttamente nell'HTML di `index.html` nella sezione `messagesGrid`.

---

## 🐸 Buona festa!

*"Tipo… ce l'ho fatta. Tipo."* — Victoria Rozhko, Dott.ssa in Economia e Marketing Internazionale
