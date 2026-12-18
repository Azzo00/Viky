/* INDOVINA CHI — unico punto da modificare quando arrivano foto e soprannomi.
   1) Quadro misterioso: salva l'immagine come games/indovina-chi-foto/quadro.jpg
      e lascia foto: 'indovina-chi-foto/quadro.jpg' qui sotto.
   2) Persone: salva ogni avatar/foto in questa cartella (es. persona-01.webp),
      poi sostituisci soprannome, foto e dettagli di ogni riga.
   I dettagli servono a ricordare tratti riconoscibili: capelli, occhiali, barba,
   sorriso, cappello, colore preferito, ecc. Non servono cognomi. */
window.INDOVINA_CHI_CONFIG = {
  quadro: {
    foto: '',
    alt: 'Quadro misterioso da indovinare',
    didascalia: 'Chi è nel quadro?'
  },
  persone: [
    {
      id: 'persona-01',
      soprannome: 'Scimmia',
      foto: 'indovina-chi-foto/persona-01.webp',
      dettagli: 'spugna gialla, ricci scuri, barbetta, collanina colorata, maglione nero sulle spalle, segno vittoria'
    },
    {
      id: 'persona-02',
      soprannome: 'Rana',
      foto: 'indovina-chi-foto/persona-02.webp',
      dettagli: 'rana verde, occhiali neri, capelli castani, maglietta rosa, lamponi, tatuaggio cane'
    },
    ...Array.from({ length: 22 }, (_, i) => ({
      id: 'persona-' + String(i + 3).padStart(2, '0'),
      soprannome: 'Persona ' + (i + 3),
      foto: '',
      dettagli: 'Avatar segnaposto: foto e dettagli in arrivo'
    }))
  ]
};
