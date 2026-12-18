# 🦀 Kit grafico tema SpongeBob — La Laurea di Viky

Kit completo per dare al sito della festa di laurea di **Victoria "Rana" Rozhko**
(Economia e Marketing Internazionale, Unimore) la grafica **concept B: menu del
Krusty Krab** — insegna di legno con corde, titolo giallo/rosa "La Laurea di Viky",
SpongeBob e Patrick col tocco da laureato, pannello hero con la Viky scelta da Aziz
(camicia bianca, gilet blu navy, rana sulla spalla, tocco e pergamena), righe menu
crema con puntini e badge gialli a stella, pulsanti giallo/rosso, footer blu mare.

La cartella `tema-spongebob/` va estratta **nella root del repo** (accanto a
`index.html` e `games/`). Da sola non cambia nulla: la grafica si applica pagina
per pagina seguendo queste istruzioni, senza toccare contenuti e logica esistenti.

---

## 📋 Prompt pronto da incollare a Claude

> Leggi `tema-spongebob/README.md` e applica la grafica tema SpongeBob (concept B
> menu Krusty Krab) al sito, **una pagina alla volta**, partendo dalla home.
> Regole ferree: **non modificare contenuti, testi esistenti, logica JavaScript,
> Firebase, QR, nomi di file o URL**. Per ogni pagina: aggiungi i due CSS del kit
> subito prima di `</head>` (dopo lo `<style>` inline esistente) e la classe
> `sb-body` al `<body>` conservando le classi esistenti; poi, dove serve,
> sostituisci solo la struttura visiva usando i componenti `sb-` e gli snippet
> del kit, riusando i contenuti veri già presenti nella pagina. Nelle pagine in
> `games/` i percorsi del kit iniziano con `../tema-spongebob/`. Nelle pagine
> proiettore/schermo/finale aggiungi anche la classe `sb-proiettore` al body.
> Non inventare data, ora o luogo della festa e non usare l'immagine dell'invito
> ("Sei invitato") come copertina del sito: nel sito va `tema-spongebob/img/viky-laureata.webp`.
> Dopo ogni pagina verifica su mobile (390px) e, per le pagine proiettore, a
> schermo grande: niente scroll orizzontale, testi leggibili, pulsanti toccabili,
> flussi Firebase invariati. Mostrami il risultato di ogni pagina prima di passare
> alla successiva.

---

## ⛔ Regole ferree

1. **Non toccare**: contenuti e testi esistenti, JavaScript, Firebase
   (`games/shared/firebase.js`, `common.js`, regole), generazione QR, nomi file, URL.
2. **Una pagina alla volta**, con verifica visiva prima di continuare.
3. **Classi nuove solo con prefisso `sb-`** (già fatto nel kit): niente conflitti
   con le classi esistenti (`.hero`, `.game-btn`, `.btn`, …).
4. **Niente data/ora/luogo inventati.** Se servono, li fornisce Aziz.
5. **L'invito non è la copertina del sito**: `invito/` contiene l'immagine
   1200×1200 con "Sei invitato" solo per l'invito. Nel sito: `img/viky-laureata.webp`.
6. **Viky è quella col gilet blu** (scelta da Aziz), non quella con la tuta nera
   del concept di riferimento.
7. Personaggi col tocco da laureato **qua e là, con misura**: insegna, hero,
   fascia personaggi, footer. Niente sticker ripetuti ovunque.
8. Se una pagina ha già una sua identità forte (es. `games/copertina.html`,
   copertina vintage della rivista RANA), applica solo l'override leggero e
   chiedi ad Aziz prima di stravolgerla.

## 🚀 Procedura passo-passo

### Passo 0 — Mettere il kit nel repo
Estrai lo zip nella root del repo: deve risultare `tema-spongebob/` accanto a
`index.html`. Committa la cartella così com'è (è autonoma, ~1 MB).

### Passo 1 — Home (`index.html`)
1. Prima di `</head>` (dopo lo `<style>` inline):
   ```html
   <link rel="stylesheet" href="tema-spongebob/css/tema-spongebob.css">
   <link rel="stylesheet" href="tema-spongebob/css/override-esistente.css">
   ```
   Prima di `</body>`:
   ```html
   <script src="tema-spongebob/js/tema-spongebob.js" defer></script>
   ```
2. `<body class="sb-body">`. Già così, ticker, hero, statistiche, timeline,
   rivista, foto, messaggi, fatti, griglia giochi, modale e footer cambiano tema
   grazie a `override-esistente.css` (rimappa le classi reali della home).
3. Poi il salto di qualità concept B, riusando i contenuti veri:
   - sostituisci l'hero con **insegna + hero** da `snippets/hero.html`;
   - aggiungi la sezione **"Il nostro menu"** con 3 righe `sb-riga-menu`
     (Statistiche / Carriera di Rana / Giochi) che linkano alle sezioni;
   - griglia giochi con carte `sb-gioco` (`snippets/carta-gioco.html`),
     stessi link e descrizioni esistenti;
   - footer `sb-footer` con frase "Tipo… ce l'ho fatta. Tipo." e pulsante
     Festeggia con `data-sb-festeggia`;
   - fondale sabbioso `sb-fondale` prima del footer.
   Riferimento completo e già montato: **`esempio/index.html`**.

### Passo 2 — Hub telefono (`games/gioca.html`)
Stessi link con `../` davanti, `class="phone sb-body"` (conserva le classi e gli
attributi esistenti). Carte gioco `sb-gioco`, pulsanti grandi toccabili.

### Passo 3 — Pagine gioco dal telefono
`asta-giocatori`, `verdetto-giocatori`, `chi-lha-detto-voto`, `quiz-buzzer`,
`premi-voto`, `foto`, `dedica`, ecc.: link con `../`, `sb-body` sul body.
Componenti utili: `sb-pannello`, `sb-scelte` (vero/falso, voti), `sb-contatore`
(puntate asta), `sb-campo`/`sb-input` (nomi, messaggi), `sb-btn`.
L'override rimappa già `.btn`, `.big-btn`, `.setup-box`, `.vote-btn`, `.toast`,
header e input esistenti: spesso basta quello.

### Passo 4 — Pagine proiettore / schermo grande
`asta-proiettore`, `verdetto-proiettore`, `taboo-proiettore`, `schermo`,
`bacheca`, `finale`: link con `../`, body con **`sb-body sb-proiettore`**
(testi e pannelli grandi da sala). Per rivelazioni e Gran Finale usa
`sb-momento` (vedi demo in `esempio/componenti.html`) e `SBTema.festeggia()`.

### Passo 5 — Regia e amministrazione
`regia`, `moderazione`, `controllo`, `invitati`, `classifica`, `premi`:
override + componenti `sb-classifica` (tabella), `sb-chip`, `sb-carta`.
Qui conta la leggibilità: tema sì, ma niente decorazioni che coprono i controlli.

### Passo 6 — Rifinitura
- Ticker con battute da `testi.md` (senza rimuovere quelle esistenti se piacciono).
- Meduse/fiori-nuvola decorativi con misura (`.sb-medusa`, `.sb-fiore`).
- Cache: se GitHub Pages serve CSS vecchi, aggiungi `?v=2` ai link del kit
  (come già fatto per `games/shared/style.css?v=…`) e incrementa a ogni modifica.

## 🗺️ Mappa sezioni → componenti del kit

| Sezione del sito | Componenti | Note |
|---|---|---|
| Ticker notizie | `.sb-ticker` (+ override `.ticker-wrap`) | battute in `testi.md` |
| Header / nav | `.sb-header`, `.sb-logo`, `.sb-nav`, `.sb-back` | logo granchio SVG |
| Titolo home | `.sb-insegna`, `.sb-titolo`, personaggi ai lati | snippet `hero.html` |
| Hero Viky | `.sb-hero`, `.sb-targhetta` | foto `img/viky-laureata.webp` |
| Menu sezioni | `.sb-menu`, `.sb-riga-menu`, `.sb-badge-stella` | snippet `riga-menu.html` |
| Statistiche 4/600/6/47/2 | `.sb-stats`, `.sb-stat` | override `.stat-item` |
| Carriera di Rana | `.sb-timeline`, `.sb-tl-item`, `.sb-tag` | override `.tl-*` |
| Rivista RANA | `.sb-rivista` | override `.magazine/.masthead` |
| Foto | `.sb-polaroid`, `.sb-foto-vuota` | override `.photo-card` |
| Messaggi | `.sb-messaggio`, form `.sb-campo` | override `.message-card` |
| Fatti di marketing | `.sb-carta` | override `.fact-card` |
| Griglia 16 giochi | `.sb-giochi`, `.sb-gioco` | snippet `carta-gioco.html` |
| Asta (puntata) | `.sb-pannello`, `.sb-contatore`, `.sb-barra` | mock in `componenti.html` |
| Verdetto / voti | `.sb-scelte`, `.sb-scelta--vero/--falso` | mock in `componenti.html` |
| Classifica | `.sb-classifica`, `.sb-primo`, `.sb-medaglia` | mock in `componenti.html` |
| Modale messaggio | `.sb-modale` | override `.modal-*` |
| Toast / conferme | `.sb-toast`, `SBTema.toast()` | override `.toast` |
| Gran Finale / rivelazioni | `.sb-momento`, `SBTema.festeggia()` | body `sb-proiettore` |
| Footer | `.sb-fondale`, `.sb-footer` | snippet `footer.html` |

## 🎨 Palette e font

| Ruolo | Colore | Variabile |
|---|---|---|
| Mare profondo (header, footer, testi forti) | `#073b5a` | `--sb-mare-profondo` |
| Mare (link, icone, pulsanti blu) | `#0b5a83` | `--sb-mare` |
| Acqua / accenti chiari | `#7fd8f2` / `#dff6fd` | `--sb-acqua(-pallida)` |
| Giallo spugna (titoli, badge, CTA) | `#ffd93b` / `#f2b705` | `--sb-spugna(-scuro)` |
| Rosa medusa (Viky, accenti) | `#ff7fb5` / `#ef4f9a` | `--sb-rosa(-forte)` |
| Rosso Krusty (CTA principale) | `#e6392f` | `--sb-rosso` |
| Legno insegna/cornici | `#a06a32` / `#6f451a` | `--sb-legno(-scuro)` |
| Crema menu/carte | `#fff7df` / `#fffdf4` | `--sb-crema` / `--sb-carta` |
| Sabbia fondale | `#f7e3ae` | `--sb-sabbia` |
| Verde rana | `#58b368` | `--sb-verde-rana` |

Font (Google Fonts, con fallback di sistema se offline):
**Luckiest Guy** titoli cartoon · **Fredoka** interfaccia e sottotitoli ·
**Nunito** testi · **Caveat** saluti, didascalie polaroid, firme.

## 📦 Cosa contiene il kit

```
tema-spongebob/
├── README.md                  ← questo file (istruzioni per Claude)
├── testi.md                   ← testi a tema pronti (menu, ticker, badge…)
├── css/
│   ├── tema-spongebob.css     ← design system concept B, classi sb-
│   └── override-esistente.css ← rimappa le classi reali del repo sul tema
├── js/
│   └── tema-spongebob.js      ← bolle, coriandoli Festeggia, reveal, toast
├── img/
│   ├── viky-laureata.webp     ← Viky scelta da Aziz (gilet blu, rana, tocco)
│   ├── spongebob-laureato.webp / patrick-laureato.webp / gary.webp
│   └── decorazioni/*.svg      ← granchio, casa ananas, fiore-nuvola, medusa,
│                                corallo, alga, conchiglia, timone, tocco,
│                                pergamena, badge stella, bolla, rana
├── esempio/
│   ├── index.html             ← home demo completa, contenuti veri
│   └── componenti.html        ← vetrina di tutti i componenti + mock giochi
├── snippets/                  ← frammenti HTML pronti da copiare
├── riferimento/               ← concept B originale (solo riferimento visivo,
│                                contiene data/luogo inventati: NON copiarli)
└── invito/                    ← invito 1200×1200 (NON è la copertina del sito)
```

Note sugli asset: le immagini dei personaggi sono ritagli illustrati
rettangolari (non scontornati): nel CSS sono presentati con angoli arrotondati
e cornice crema, come ritratti — non cercare di renderli trasparenti.
Tutte le immagini sono ottimizzate WebP (13–180 KB) per GitHub Pages.

## ✅ Checklist finale (per ogni pagina)

- [ ] Link CSS del kit **dopo** lo `<style>` inline, percorsi giusti (`../` in `games/`)
- [ ] Body con `sb-body` (+ `sb-proiettore` sulle pagine schermo), classi vecchie conservate
- [ ] Contenuti, link, JS e Firebase **identici** a prima (diff controllato)
- [ ] Mobile 390px: niente scroll orizzontale, pulsanti ≥ 48px, testi leggibili
- [ ] Proiettore 1920×1080 (pagine schermo): titoli grandi, contrasto forte
- [ ] Viky col gilet blu, niente invito "Sei invitato" nel sito, niente date inventate
- [ ] Personaggi col tocco presenti ma non ripetuti ovunque
- [ ] `prefers-reduced-motion` rispettato (già nel CSS/JS del kit)
- [ ] Prova reale: messaggio in bacheca, un voto dal telefono, pulsante Festeggia
