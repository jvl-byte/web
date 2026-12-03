// ===========================
// JEVEL — panels.js
// Paneles tipo disco (catálogo y fanzines), compartidos por
// index.html y dipoyk/index.html. Expone window.JevelPanels.
// ===========================
(function () {
  function t(key) { return (window._jevelT && window._jevelT[key]) || key; }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  // ---- Helpers compartidos por todas las páginas ----
  function currentLang() {
    try { return localStorage.getItem('jevel-language') || 'es'; } catch (e) { return 'es'; }
  }

  // Texto en el idioma pedido. Acepta un string simple o un objeto {es,en,pt}.
  function pick(v, lang) {
    if (v == null) return '';
    if (typeof v === 'string') return v;
    return v[lang] || v.es || v.en || v.pt || '';
  }

  // Descarga un JSON (sin caché). Falla también si el servidor responde 404/500.
  async function loadJSON(url) {
    const r = await fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now());
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }

  // Mensaje de error visible, con botón para reintentar.
  function showError(el, retry) {
    el.innerHTML = `<div class="status-msg" role="alert"><div>${esc(t('loadError'))}</div><button class="status-retry" type="button">${esc(t('retry'))}</button></div>`;
    el.querySelector('.status-retry').addEventListener('click', () => {
      el.innerHTML = `<div class="status-msg">${esc(t('recordboxLoading'))}</div>`;
      retry();
    });
  }

  // Descripción en el idioma pedido. Acepta {es,en,pt} o un string simple.
  function getDescripcion(d, lang) { return pick(d.descripcion, lang); }

  // Las rutas en data.json son solo el nombre del archivo; la carpeta se agrega acá.
  // Si el valor ya trae una carpeta o es una URL completa, se respeta tal cual.
  function asset(dir, name) {
    if (!name) return '';
    return /^(?:https?:|data:)|\//.test(name) ? name : dir + '/' + name;
  }

  // ---- Lightbox de portada (se crea la primera vez que se usa) ----
  let lb = null;
  function ensureLightbox() {
    if (lb) return lb;
    lb = document.createElement('div');
    lb.className = 'fz-lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = '<button class="fz-lightbox-close" type="button"></button><img alt=""/>';
    lb.addEventListener('click', () => lb.classList.remove('open'));
    document.body.appendChild(lb);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('open'); });
    return lb;
  }
  function openCover(item) {
    const box = ensureLightbox();
    const img = box.querySelector('img');
    img.src = item.cover; img.alt = item.titulo || '';
    const btn = box.querySelector('.fz-lightbox-close');
    btn.textContent = t('fanzineClose');
    box.classList.add('open');
    btn.focus();
  }

  const PN_PALETTE = [
    { bg: '#2f6f68', ink: '#f3ead2' },
    { bg: '#efe6d2', ink: '#1a1209' },
    { bg: '#c8440a', ink: '#fafafa' },
    { bg: '#7a9a6d', ink: '#1a1209' },
    { bg: '#1a1209', ink: '#fafafa' }
  ];
  const PN_SOON_W = 60, PN_GAP = 12;
  const pnFits = new Map(); // wrap -> fit(); se reajusta todo al cambiar el tamaño de la ventana
  window.addEventListener('resize', () => pnFits.forEach(f => f()));

  // o: { wrap, items, state:{sel}, portrait, prev, next, onBuy(item) (para botones con data-buy),
  //      title(it), short(it), year(it), tag(it), head(it), meta(it), body(it), actions(it) }
  // Todas las funciones devuelven HTML ya escapado. Cada item usa: titulo, cover.
  function makePanels(o) {
    const { wrap, items, state } = o;
    const n = items.length;
    if (!n) { wrap.innerHTML = `<div class="recordbox-empty">${t('recordboxEmpty')}</div>`; return; }
    if (state.sel >= n) state.sel = 0;

    const panels = items.map((d, i) => {
      const p = PN_PALETTE[i % PN_PALETTE.length];
      const cands = coverCandidates(d);
      const cover = cands.length
        ? `<img src="${esc(cands[d._ci])}" alt="" draggable="false"/>`
        : fallbackHtml(esc(d.titulo), o.head(d));
      const body = o.body ? o.body(d) : '';
      return `
      <div class="pn-panel" data-i="${i}" style="--pn-bg:${p.bg};--pn-ink:${p.ink}">
        <div class="pn-off${cands.length ? ' has-img' : ''}">
          ${cands.length ? `<img class="pn-off-img" alt="" draggable="false"/>` : ''}
          <span class="pn-num">${String(i + 1).padStart(2, '0')}</span>
          <span class="pn-short" dir="auto">${o.short(d)}</span>
          <span class="pn-year">${o.year(d)}</span>
        </div>
        <div class="pn-on">
          <div class="pn-left">
            <div class="pn-cover">${cover}</div>
            <div class="pn-tag">${o.tag(d)}</div>
          </div>
          <div class="pn-right">
            <div>
              ${o.head(d) ? `<div class="pn-artist">${o.head(d)}</div>` : ''}
              <h2 class="pn-title" dir="auto">${esc(d.titulo)}</h2>
              ${o.meta(d) ? `<div class="pn-meta">${o.meta(d)}</div>` : ''}
            </div>
            ${body ? `<div class="pn-desc">${body}</div>` : '<div></div>'}
            <div class="pn-actions">
              ${o.actions(d)}
              ${cands.length ? `<button class="pn-btn ghost view-cover" type="button" data-track="portada/${esc(d.titulo)}">${t('fanzineView')}</button>` : ''}
            </div>
          </div>
        </div>
        <button class="pn-hit" type="button" aria-label="${esc(d.titulo)}"></button>
      </div>`;
    }).join('');

    wrap.innerHTML = `
      <div class="crate-bar">
        <span class="crate-count"></span>
        <button class="crate-btn crate-prev" type="button" aria-label="${o.prev}">←</button>
        <button class="crate-btn crate-next" type="button" aria-label="${o.next}">→</button>
      </div>
      <div class="pn-grid${o.portrait ? ' portrait' : ''}">${panels}<div class="pn-soon" aria-hidden="true">${t('comingSoon')}</div></div>`;

    const grid = wrap.querySelector('.pn-grid');
    const q = s => wrap.querySelector(s);

    // Ancho del panel abierto según el espacio disponible; si no alcanza para
    // mostrar tapa + texto, pasa a modo vertical (acordeón).
    const fit = () => {
      const W = grid.clientWidth;
      const cw = n <= 2 ? 120 : n <= 4 ? 96 : 72;
      const aw = W - (n - 1) * cw - PN_SOON_W - PN_GAP * n;
      grid.classList.toggle('vert', aw < (o.portrait ? 540 : 620));
      grid.style.setProperty('--aw', aw + 'px');
      grid.style.setProperty('--cols', items.map((_, i) => (i === state.sel ? aw : cw) + 'px').join(' ') + ' ' + PN_SOON_W + 'px');
      grid.style.setProperty('--rows', items.map((_, i) => (i === state.sel ? (o.portrait ? '760px' : '660px') : '64px')).join(' '));
    };
    pnFits.set(wrap, fit);

    const select = i => {
      if (i < 0 || i >= n) return;
      state.sel = i;
      wrap.querySelectorAll('.pn-panel').forEach(el => {
        const on = +el.dataset.i === i;
        el.classList.toggle('on', on);
        el.querySelector('.pn-hit').setAttribute('aria-pressed', on);
      });
      q('.crate-count').textContent = `${i + 1} / ${n}`;
      q('.crate-prev').disabled = i === 0;
      q('.crate-next').disabled = i === n - 1;
      fit();
    };

    wrap.querySelectorAll('.pn-panel').forEach(el => {
      const i = +el.dataset.i;
      wireCover(el, items[i], o);
      el.querySelector('.pn-hit').addEventListener('click', () => select(i));
      const vb = el.querySelector('.view-cover');
      if (vb) vb.addEventListener('click', () => openCover(items[i]));
      el.querySelectorAll('[data-buy]').forEach(b => b.addEventListener('click', () => o.onBuy && o.onBuy(items[i], b)));
    });
    q('.crate-prev').addEventListener('click', () => select(state.sel - 1));
    q('.crate-next').addEventListener('click', () => select(state.sel + 1));
    wrap.onkeydown = e => {
      if (e.key === 'ArrowLeft') select(state.sel - 1);
      if (e.key === 'ArrowRight') select(state.sel + 1);
    };
    select(state.sel);
  }


  // ---- Portadas ----
  // El nombre en data.json puede venir sin extensión (ej. "Di Poyk 1 - Portada");
  // en ese caso se prueban las extensiones habituales, una por una, usando la
  // propia imagen (sin esperar ni descargar nada de antemano). Si ninguna
  // existe, se usa la tapa tipográfica en vez de una imagen rota.
  const IMG_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.JPG', '.JPEG', '.PNG', '.WEBP'];
  function coverCandidates(it) {
    if (!it._cands) {
      const base = it.cover || '';
      it._cands = !base ? [] : /\.[a-z0-9]{2,5}$/i.test(base) ? [base] : IMG_EXTS.map(e => base + e);
      it._ci = 0;
    }
    return it._cands;
  }
  function fallbackHtml(title, head) {
    return `<div class="pn-cover-fallback"><div><b dir="auto">${title}</b></div><i>${head}</i></div>`;
  }
  // Conecta la <img> de la tapa grande de un panel: ella decide qué archivo
  // existe; la imagen del panel cerrado copia el resultado.
  function wireCover(panel, it, o) {
    const cands = coverCandidates(it);
    const img = panel.querySelector('.pn-cover img');
    if (!img || !cands.length) return;
    const off = panel.querySelector('.pn-off-img');
    img.addEventListener('load', () => {
      it.cover = cands[it._ci];
      if (off) off.src = cands[it._ci];
    });
    img.addEventListener('error', () => {
      if (it._ci < cands.length - 1) { it._ci++; img.src = cands[it._ci]; return; }
      console.warn('Portada no encontrada:', cands[0]);
      it.cover = ''; it._cands = [];
      panel.querySelector('.pn-cover').innerHTML = fallbackHtml(esc(it.titulo), o.head(it));
      const offBox = panel.querySelector('.pn-off');
      if (off) off.remove();
      if (offBox) offBox.classList.remove('has-img');
      const vb = panel.querySelector('.view-cover');
      if (vb) vb.remove();
    });
  }


  // Los estilos de esta ventana viajan dentro de panels.js (no dependen de panels.css)
  const BUY_CSS = `
.bm { position: fixed; inset: 0; z-index: 2000; background: rgba(26,18,9,0.72); display: flex; align-items: center; justify-content: center; padding: 20px; overflow-y: auto; }
.bm-box { position: relative; display: flex; gap: 34px; width: 100%; max-width: 920px; max-height: calc(100vh - 40px); overflow-y: auto; box-sizing: border-box; padding: 34px; background: var(--paper,#fafafa); border: 2px solid var(--ink,#1a1209); box-shadow: 8px 8px 0 var(--ink,#1a1209); }
.bm-close { position: absolute; top: 6px; right: 8px; width: 44px; height: 44px; background: none; border: 0; cursor: pointer; font-size: 1.1rem; color: var(--ink,#1a1209); z-index: 1; }
.bm-close:hover { color: var(--accent,#c8440a); }
.bm-cover { flex: 0 0 auto; align-self: flex-start; width: min(270px, calc((100vh - 150px) * 0.75)); aspect-ratio: 3 / 4; border: 2px solid var(--ink,#1a1209); box-shadow: 6px 6px 0 var(--ink,#1a1209); overflow: hidden; background: #2f6f68; color: #f3ead2; }
.bm-cover img { display: block; width: 100%; height: 100%; object-fit: cover; }
.bm-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 16px; padding-right: 30px; }
.bm-kicker { font-family: var(--font-mono,'Courier Prime',monospace); font-size: 0.78rem; letter-spacing: 0.15em; text-transform: uppercase; color: var(--mid,#5a5044); }
.bm-title { margin: 8px 0 0; font-family: var(--font-display,'Special Elite',serif); font-weight: 400; font-size: 2.1rem; line-height: 1.08; overflow-wrap: anywhere; }
.bm-desc { margin: 0; font-family: var(--font-body,'Libre Baskerville',serif); font-size: 0.9rem; line-height: 1.65; color: var(--mid,#5a5044); }
.bm-action { margin-top: auto; padding: 24px 26px; background: var(--ink,#1a1209); color: var(--paper,#fafafa); box-shadow: 6px 6px 0 var(--accent,#c8440a); }
.bm-cta { margin: 0 0 20px; font-family: var(--font-display,'Special Elite',serif); font-weight: 400; font-size: 1.55rem; line-height: 1.2; }
.bm-pay { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 18px 34px; }
.bm-step { margin: 16px 0 0; padding-bottom: 16px; margin-bottom: 16px; border-bottom: 1px solid rgba(250,250,250,0.3); font-family: var(--font-body,'Libre Baskerville',serif); font-size: 1rem; line-height: 1.45; font-style: italic; }
.bm-label { display: block; margin-bottom: 7px; font-family: var(--font-mono,'Courier Prime',monospace); font-size: 0.68rem; letter-spacing: 0.18em; text-transform: uppercase; color: #cfc6b6; }
.bm-price { display: block; font-family: var(--font-display,'Special Elite',serif); font-size: 2.2rem; line-height: 1; }
.bm-aliasrow { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.bm-alias { padding: 6px 14px; border: 2px dashed var(--paper,#fafafa); font-family: var(--font-mono,'Courier Prime',monospace); font-weight: 700; font-size: 1.3rem; letter-spacing: 0.04em; }
.bm-contact { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 14px; }
.bm-contact .bm-label { margin: 0; }
.bm-mail { font-family: var(--font-mono,'Courier Prime',monospace); font-size: 0.98rem; color: var(--paper,#fafafa); border-bottom: 1px solid var(--paper,#fafafa); text-decoration: none; overflow-wrap: anywhere; }
.bm-mail:hover { color: #f0a070; border-color: #f0a070; }
.bm .pn-btn { font-family: var(--font-mono,'Courier Prime',monospace); font-size: 0.78rem; letter-spacing: 0.1em; text-transform: uppercase; text-align: center; text-decoration: none; padding: 10px 16px; cursor: pointer; border: 2px solid var(--paper,#fafafa); background: var(--paper,#fafafa); color: var(--ink,#1a1209); transition: background 0.15s, color 0.15s, border-color 0.15s; }
.bm .pn-btn:hover { background: var(--accent,#c8440a); border-color: var(--accent,#c8440a); color: var(--paper,#fafafa); }
.bm .bm-link { display: inline-block; margin-top: 16px; background: transparent; color: var(--paper,#fafafa); }
.bm .bm-link:hover { background: var(--paper,#fafafa); border-color: var(--paper,#fafafa); color: var(--ink,#1a1209); }
.bm .pn-cover-fallback { box-sizing: border-box; width: 100%; height: 100%; padding: 20px; display: flex; flex-direction: column; justify-content: space-between; }
.bm .pn-cover-fallback b { font-family: var(--font-display,'Special Elite',serif); font-weight: 400; font-size: 2rem; line-height: 1; }
@media (max-height: 720px) { .bm-desc { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4; line-clamp: 4; overflow: hidden; } .bm-box { padding: 26px; } .bm-action { padding: 18px 22px; } .bm-cta { font-size: 1.3rem; margin-bottom: 14px; } }
@media (max-width: 640px) {
  .bm { padding: 12px; }
  .bm-box { display: grid; grid-template-columns: 104px 1fr; gap: 14px 16px; padding: 18px 16px; max-height: calc(100vh - 24px); }
  .bm-cover { grid-column: 1; grid-row: 1; width: 104px; box-shadow: 4px 4px 0 var(--ink,#1a1209); }
  .bm-body { display: contents; }
  .bm-head { grid-column: 2; grid-row: 1; align-self: center; padding-right: 28px; }
  .bm-title { font-size: 1.35rem; margin-top: 6px; }
  .bm-kicker { font-size: 0.68rem; }
  .bm-desc { grid-column: 1 / -1; grid-row: 2; font-size: 0.82rem; line-height: 1.55; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; overflow: hidden; }
  .bm-action { grid-column: 1 / -1; grid-row: 3; margin-top: 0; padding: 16px 16px 18px; box-shadow: 5px 5px 0 var(--accent,#c8440a); }
  .bm-cta { font-size: 1.15rem; margin-bottom: 14px; }
  .bm-pay { gap: 12px 22px; }
  .bm-step { font-size: 0.9rem; margin-top: 12px; padding-bottom: 12px; margin-bottom: 12px; }
  .bm-price { font-size: 1.7rem; }
  .bm-alias { font-size: 1.1rem; padding: 5px 10px; }
}
`;
  function ensureBuyStyles() {
    if (document.getElementById('bm-styles')) return;
    const st = document.createElement('style');
    st.id = 'bm-styles';
    st.textContent = BUY_CSS;
    document.head.appendChild(st);
  }

  // ---- Ventana previa a la compra (fanzines) ----
  // opts: { item, desc, alias, email }
  function openBuy(opts) {
    ensureBuyStyles();
    const it = opts.item;
    const opener = document.activeElement;
    const box = document.createElement('div');
    box.className = 'bm';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', it.titulo || '');
    const cover = it.cover
      ? `<img src="${esc(it.cover)}" alt="" draggable="false"/>`
      : fallbackHtml(esc(it.titulo), '');
    const kicker = [it.numero ? `${t('fanzineIssue')} ${it.numero}` : '', it.fecha].filter(Boolean).map(esc).join(' · ');
    box.innerHTML = `
      <div class="bm-box">
        <button class="bm-close" type="button" aria-label="${esc(t('fanzineClose'))}">✕</button>
        <div class="bm-cover">${cover}</div>
        <div class="bm-body">
          <div class="bm-head">
            ${kicker ? `<div class="bm-kicker">${kicker}</div>` : ''}
            <h2 class="bm-title" dir="auto">${esc(it.titulo)}</h2>
          </div>
          ${opts.desc ? `<p class="bm-desc">${esc(opts.desc)}</p>` : ''}
          <div class="bm-action">
            <p class="bm-cta">${esc(t('fanzineBuyPre'))}</p>
            <div class="bm-pay">
              ${it.precio ? `<div><span class="bm-label">${esc(t('fanzinePrice'))}</span><span class="bm-price">${esc(it.precio)}</span></div>` : ''}
              <div><span class="bm-label">${esc(t('fanzineAlias'))}</span><div class="bm-aliasrow"><span class="bm-alias">${esc(opts.alias)}</span><button class="pn-btn bm-copy" type="button" data-track="copiar-alias">${esc(t('fanzineCopy'))}</button></div></div>
            </div>
            <p class="bm-step">${esc(t('fanzineSendProof'))}</p>
            <div class="bm-contact"><span class="bm-label">${esc(t('fanzineContact'))}</span><a class="bm-mail" data-track="mail-fanzine" href="mailto:${esc(opts.email)}">${esc(opts.email)}</a></div>
            ${it.comprar ? `<a class="pn-btn bm-link" data-track="link-compra" href="${esc(it.comprar)}" target="_blank" rel="noopener">${esc(t('fanzineBuyLink'))} →</a>` : ''}
          </div>
        </div>
      </div>`;

    const close = () => {
      document.removeEventListener('keydown', onKey);
      box.remove();
      document.body.style.overflow = '';
      if (opener && opener.focus) opener.focus();
    };
    const onKey = e => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { // el foco no se escapa de la ventana
        const f = [...box.querySelectorAll('button, a[href]')];
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    box.addEventListener('click', e => { if (e.target === box) close(); });
    box.querySelector('.bm-close').addEventListener('click', close);

    const copyBtn = box.querySelector('.bm-copy');
    copyBtn.addEventListener('click', async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(opts.alias); ok = true; } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = opts.alias; document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand('copy'); } catch (e2) {}
        ta.remove();
      }
      if (ok) {
        copyBtn.textContent = t('fanzineCopied');
        setTimeout(() => { copyBtn.textContent = t('fanzineCopy'); }, 1800);
      }
    });

    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    document.body.appendChild(box);
    box.querySelector('.bm-close').focus();
  }

  window.JevelPanels = { t, esc, currentLang, pick, loadJSON, showError, getDescripcion, asset, makePanels, openCover, openBuy };
})();
