# Indovina Chi — foto e nomi

Quando Aziz manda il materiale:

1. Salva il quadro misterioso come `quadro.jpg` in questa cartella.
2. Salva foto/avatar delle persone in questa cartella, meglio quadrati e leggeri
   (`.webp` o `.jpg`, circa 600×600 px), per esempio `persona-01.webp`.
3. Apri `config.js` in questa cartella e aggiorna:
   - `quadro.foto = 'indovina-chi-foto/quadro.jpg'`
   - per ogni persona: `soprannome`, `foto: 'indovina-chi-foto/persona-01.webp'`
     e `dettagli` riconoscibili (capelli, occhiali, barba, sorriso, accessori).
4. Si possono aggiungere o togliere righe `persone`: la griglia si adatta.
   Consigliate 12, 18 o 24 persone.
5. Dopo aver sostituito i file, aggiorna la versione `?v=` di `config.js`
   nelle due pagine del gioco se i telefoni mostrano ancora i segnaposto.

Finché `foto` è vuoto, il gioco mostra avatar cartoon generici numerati.
