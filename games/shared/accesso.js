/* Accesso del conduttore: chiede una password prima di mostrare la pagina.
   Il sito è statico, quindi è solo un lucchetto per gli invitati curiosi, non una protezione vera.
   Una volta inserita, il browser la ricorda (localStorage) e non la richiede più.
   Non si attiva dentro lo Schermo (iframe) né con ?big (classifica sul proiettore). */
(() => {
  const HASH = '5705a82920cee05ca634e8a82a2a11be30aa0d655c7b87a67d48b828e8e46144'; // SHA-256 della password, minuscola
  const KEY = 'vikyRegiaOk';
  if (window.top !== window || /[?&]big\b/.test(location.search)) return;
  if (localStorage.getItem(KEY) === HASH) return;

  const hide = document.createElement('style');
  hide.textContent = 'body>*:not(#accessoGate){visibility:hidden!important;}';
  document.head.appendChild(hide);

  async function sha(s){
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }

  function build(){
    const g = document.createElement('div');
    g.id = 'accessoGate';
    g.innerHTML = `
      <form style="width:min(340px,90vw);background:#fffdf4;border:4px solid #a06a32;border-radius:22px;padding:26px 22px;text-align:center;box-shadow:0 16px 40px rgba(0,0,0,.45);color:#073b5a;font-family:inherit;">
        <div style="font-size:44px;line-height:1;">🔒</div>
        <div style="font-size:22px;font-weight:800;margin:10px 0 4px;color:#073b5a;">Solo per il conduttore</div>
        <div style="font-size:14px;margin-bottom:14px;color:#073b5a;">Inserisci la password</div>
        <input type="password" autocomplete="current-password" aria-label="Password" style="width:100%;font-size:20px;padding:12px;border-radius:12px;border:2.5px solid #a06a32;background:#fff;color:#073b5a;text-align:center;">
        <div class="accesso-err" style="min-height:20px;margin:8px 0 4px;font-size:14px;font-weight:700;color:#b3231b;"></div>
        <button type="submit" style="width:100%;font-size:17px;font-weight:800;padding:14px;border:none;border-radius:16px;background:#ffd93b;color:#073b5a;cursor:pointer;box-shadow:0 5px 0 rgba(111,69,26,.45);">Entra</button>
        <a href="../index.html" style="display:inline-block;margin-top:14px;font-size:13px;color:#073b5a;">← Torna al sito</a>
      </form>`;
    g.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(4,38,58,.92);';
    document.body.appendChild(g);
    const inp = g.querySelector('input'), err = g.querySelector('.accesso-err');
    inp.focus();
    g.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault();
      if(await sha(inp.value.trim().toLowerCase()) === HASH){
        localStorage.setItem(KEY, HASH);
        g.remove(); hide.remove();
      } else {
        err.textContent = 'Password sbagliata';
        inp.value = ''; inp.focus();
      }
    });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', build) : build();
})();
