/* Comandi dalla Regia.
   Quando un gioco è aperto dentro lo Schermo (proiettore), i suoi pulsanti e campi spariscono
   dalla proiezione e compaiono nella Regia, che li preme al posto tuo.
   Firebase: regia/comandi = {page, items:[{id, kind, label, value, disabled}], t}  (lo pubblica il proiettore)
             regia/comando = {page, id, value, n}                               (lo scrive la Regia)
   Aperta da sola (portatile, prove) la pagina resta com'è, con i suoi pulsanti. */
(() => {
  if(window.top === window || typeof db === 'undefined' || !db) return;
  let inSchermo = false;
  try { inSchermo = /schermo\.html$/.test(window.top.location.pathname); } catch(e){}
  if(!inSchermo) return;

  const PAGE = location.pathname.split('/').pop() || 'index.html';
  const SEL = 'button, input, select, textarea';
  const KEEP = '.ans-btn';            // pulsanti che sono anche contenuto (le risposte di Avanti): restano visibili

  document.documentElement.classList.add('rc-on');
  /* Sul proiettore nessuno può rispondere a una finestra di conferma: i comandi arrivano già
     confermati dalla Regia (che chiede conferma da sé per Ricomincia/Azzera). */
  window.confirm = () => true;
  window.alert = msg => console.log('[avviso]', msg);
  const st = document.createElement('style');
  st.textContent = `html.rc-on body :is(${SEL}):not(${KEEP}):not(header *){position:absolute!important;left:-10000px!important;top:auto!important;}
html.rc-on body :is(${KEEP}){pointer-events:none;}
html.rc-on body :is(.field-label,.setup-label){display:none!important;}`;   /* le etichette dei campi: i campi sono nella Regia */
  document.head.appendChild(st);

  let seq = 0;
  const idOf = el => el.dataset.rc || (el.dataset.rc = String(++seq));

  function visible(el){
    for(let n = el; n && n !== document.body; n = n.parentElement){
      const cs = getComputedStyle(n);
      if(cs.display === 'none' || cs.visibility === 'hidden') return false;
    }
    return true;
  }
  function labelOf(el){
    let t = (el.getAttribute('aria-label') || el.innerText || el.value || '').replace(/\s+/g, ' ').trim();
    if(el.matches('input, select, textarea')){
      const prev = el.previousElementSibling, lab = prev && !prev.matches(SEL) ? (prev.innerText || '').trim() : '';
      t = (el.getAttribute('aria-label') || (lab && lab.length < 50 ? lab : '') || (el.placeholder || '').split('\n')[0] || '').trim();
    }
    if(t.length <= 2){            // "+" / "−": aggiungi il nome della riga (es. la squadra)
      for(let n = el.parentElement, i = 0; n && i < 3; n = n.parentElement, i++){
        const ctx = (n.innerText || '').split('\n').map(s => s.trim()).find(s => s && s !== t && !/^[+−-]$/.test(s));
        if(ctx){ t = `${ctx.slice(0, 22)} ${el.title || t}`.trim(); break; }
      }
    }
    if(!t && el.matches('input, select, textarea')){
      const lab = el.closest('div') && el.closest('div').querySelector('label, .field-label, .setup-label');
      t = lab ? lab.innerText.trim() : 'Campo';
    }
    return t.slice(0, 60);
  }

  let last = '';
  function publish(){
    const items = [];
    document.querySelectorAll(SEL).forEach(el => {
      if(el.closest('header') || el.type === 'hidden' || el.type === 'file' || !visible(el)) return;
      const kind = el.tagName === 'BUTTON' ? 'button' : el.tagName === 'TEXTAREA' ? 'textarea' : el.tagName === 'SELECT' ? 'select' : (el.type === 'number' ? 'number' : 'text');
      const it = { id: idOf(el), kind, label: labelOf(el) };
      if(kind !== 'button') it.value = el.value;
      if(kind === 'select') it.options = [...el.options].map(o => o.text);
      if(el.disabled) it.disabled = true;
      if(kind === 'button' && /\b(on|active)\b/.test(el.className)) it.on = true;
      items.push(it);
    });
    items.push({ id: '_up', kind: 'button', label: '⬆ Scorri su', scroll: true }, { id: '_down', kind: 'button', label: '⬇ Scorri giù', scroll: true });
    const json = JSON.stringify(items);
    if(json === last) return;
    last = json;
    db.ref('regia/comandi').set({ page: PAGE, items, t: firebase.database.ServerValue.TIMESTAMP });
  }
  let queued = null;
  const schedule = () => { clearTimeout(queued); queued = setTimeout(publish, 150); };
  new MutationObserver(schedule).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'disabled', 'hidden'] });
  document.addEventListener('input', schedule, true);
  setInterval(() => { last = ''; publish(); }, 4000);   // rete di sicurezza: ripubblica anche se un'altra copia ha scritto sopra
  schedule();

  let first = true;
  db.ref('regia/comando').on('value', s => {
    if(first){ first = false; return; }   // ignora il comando rimasto da prima
    const c = s.val();
    if(!c || c.page !== PAGE) return;
    if(c.id === '_up' || c.id === '_down'){ window.scrollBy({ top: (c.id === '_up' ? -1 : 1) * innerHeight * .7, behavior: 'smooth' }); return; }
    const el = document.querySelector(`[data-rc="${CSS.escape(String(c.id))}"]`);
    if(!el || el.disabled) return;
    if(el.tagName === 'BUTTON'){ el.click(); return; }
    if(el.tagName === 'SELECT' && typeof c.value === 'number') el.selectedIndex = c.value;
    else el.value = c.value == null ? '' : String(c.value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    schedule();
  });
})();
