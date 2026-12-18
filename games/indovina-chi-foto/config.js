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
  persone: Array.from({ length: 24 }, (_, i) => ({
    id: 'persona-' + String(i + 1).padStart(2, '0'),
    soprannome: 'Persona ' + (i + 1),
    foto: '',
    dettagli: 'Avatar segnaposto: foto e dettagli in arrivo'
  }))
};
