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

  // Descripción en el idioma pedido. Acepta {es,en,pt} o un string simple.
  function getDescripcion(d, lang) {
    const desc = d.descripcion;
    if (!desc) return '';
    if (typeof desc === 'string') return desc;
    return desc[lang] || desc.es || desc.en || desc.pt || '';
  }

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

  // o: { wrap, items, state:{sel}, portrait, prev, next,
  //      title(it), short(it), year(it), tag(it), head(it), meta(it), body(it), actions(it) }
  // Todas las funciones devuelven HTML ya escapado. Cada item usa: titulo, cover.
  function buildPanels(o) {
    const { wrap, items, state } = o;
    const n = items.length;
    if (!n) { wrap.innerHTML = `<div class="recordbox-empty">${t('recordboxEmpty')}</div>`; return; }
    if (state.sel >= n) state.sel = 0;

    const panels = items.map((d, i) => {
      const p = PN_PALETTE[i % PN_PALETTE.length];
      const cover = d.cover
        ? `<img src="${esc(d.cover)}" alt="" draggable="false"/>`
        : `<div class="pn-cover-fallback"><div><b dir="auto">${esc(d.titulo)}</b></div><i>${o.head(d)}</i></div>`;
      const body = o.body ? o.body(d) : '';
      return `
      <div class="pn-panel" data-i="${i}" style="--pn-bg:${p.bg};--pn-ink:${p.ink}">
        <div class="pn-off${d.cover ? ' has-img' : ''}">
          ${d.cover ? `<img class="pn-off-img" src="${esc(d.cover)}" alt="" loading="lazy" draggable="false"/>` : ''}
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
              ${d.cover ? `<button class="pn-btn ghost view-cover" type="button">${t('fanzineView')}</button>` : ''}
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
      el.querySelector('.pn-hit').addEventListener('click', () => select(i));
      const vb = el.querySelector('.view-cover');
      if (vb) vb.addEventListener('click', () => openCover(items[i]));
    });
    q('.crate-prev').addEventListener('click', () => select(state.sel - 1));
    q('.crate-next').addEventListener('click', () => select(state.sel + 1));
    wrap.onkeydown = e => {
      if (e.key === 'ArrowLeft') select(state.sel - 1);
      if (e.key === 'ArrowRight') select(state.sel + 1);
    };
    select(state.sel);
  }


  // ---- Portadas: se comprueba que cada archivo exista antes de dibujar ----
  // Si el nombre viene sin extensión (ej. "Di Poyk 1 - Portada") se prueban
  // las extensiones habituales. Si el archivo no existe, la portada queda
  // vacía y se usa la tapa tipográfica en vez de una imagen rota.
  const IMG_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.JPG', '.JPEG', '.PNG', '.WEBP'];
  function probe(src) {
    return new Promise(resolve => {
      const img = new Image();
      const done = ok => { clearTimeout(timer); resolve(ok); };
      const timer = setTimeout(() => done(false), 6000);
      img.onload = () => done(true);
      img.onerror = () => done(false);
      img.src = src;
    });
  }
  function resolveCover(it) {
    if (!it.cover) return Promise.resolve();
    if (it._coverP) return it._coverP; // evita comprobar dos veces si se re-renderiza
    const orig = it.cover;
    const hasExt = /\.[a-z0-9]{2,5}$/i.test(orig);
    const candidates = hasExt ? [orig] : IMG_EXTS.map(e => orig + e);
    it._coverP = (async () => {
      let found = '';
      for (const c of candidates) { if (await probe(c)) { found = c; break; } }
      if (!found) console.warn('Portada no encontrada:', orig);
      it.cover = found;
    })();
    return it._coverP;
  }
  function resolveCovers(items) { return Promise.all(items.map(resolveCover)); }

  function makePanels(o) {
    return resolveCovers(o.items || []).then(() => buildPanels(o));
  }

  window.JevelPanels = { t, esc, getDescripcion, asset, makePanels, openCover };
})();
