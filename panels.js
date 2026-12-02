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
              ${cands.length ? `<button class="pn-btn ghost view-cover" type="button">${t('fanzineView')}</button>` : ''}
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


  // ---- Ventana previa a la compra (fanzines) ----
  // opts: { item, desc, alias, email }
  function openBuy(opts) {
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
    box.innerHTML = `
      <div class="bm-box">
        <button class="bm-close" type="button" aria-label="${esc(t('fanzineClose'))}">✕</button>
        <div class="bm-cover">${cover}</div>
        <div class="bm-body">
          <div>
            ${it.numero ? `<div class="bm-num">${esc(t('fanzineIssue'))} ${esc(it.numero)}</div>` : ''}
            <h2 class="bm-title" dir="auto">${esc(it.titulo)}</h2>
          </div>
          ${opts.desc ? `<div class="bm-desc">${esc(opts.desc)}</div>` : ''}
          <div class="bm-cta">${esc(t('fanzineBuyPre'))}</div>
          <div class="bm-rows">
            ${it.precio ? `<div class="bm-row"><span class="bm-label">${esc(t('fanzinePrice'))}</span><span class="bm-val">${esc(it.precio)}</span></div>` : ''}
            <div class="bm-row"><span class="bm-label">${esc(t('fanzineAlias'))}</span><span class="bm-val bm-alias">${esc(opts.alias)}</span><button class="pn-btn ghost bm-copy" type="button">${esc(t('fanzineCopy'))}</button></div>
            <div class="bm-row"><span class="bm-label">${esc(t('fanzineContact'))}</span><a class="bm-val bm-mail" href="mailto:${esc(opts.email)}">${esc(opts.email)}</a></div>
          </div>
          ${it.comprar ? `<a class="pn-btn solid" href="${esc(it.comprar)}" target="_blank" rel="noopener">${esc(t('fanzineBuyLink'))} →</a>` : ''}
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

  window.JevelPanels = { t, esc, getDescripcion, asset, makePanels, openCover, openBuy };
})();
