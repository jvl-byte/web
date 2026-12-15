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
    // Si la página ya empezó a bajarlo (ver <head>), se reutiliza esa descarga una sola vez
    const early = window.__early && window.__early[url];
    if (early) { delete window.__early[url]; try { return await early; } catch (e) { /* se reintenta normal */ } }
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
  const PN_SOON_W = 60, PN_GAP = 12, PN_PAD = 8;
  const PN_REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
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
        ? `<img src="${esc(cands[d._ci])}" alt="" draggable="false" loading="lazy" decoding="async"/>`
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
      <div class="pn-scroll"><div class="pn-grid${o.portrait ? ' portrait' : ''}">${panels}<div class="pn-soon" aria-hidden="true">${t('comingSoon')}</div></div></div>`;

    const scroller = wrap.querySelector('.pn-scroll');
    const grid = wrap.querySelector('.pn-grid');
    const q = s => wrap.querySelector(s);

    // Las tapas contraídas son siempre tiras verticales (disposición horizontal).
    // El panel abierto tiene un ancho mínimo; si no entra en la pantalla, el
    // conjunto se desplaza con scroll horizontal (con bordes que se desvanecen).
    const metrics = () => {
      const W = scroller.clientWidth;
      // Móvil: el panel abierto ocupa casi todo el ancho y las tiras vecinas asoman a los costados
      const mob = W < 600;
      const cw = mob ? 44 : n <= 2 ? 120 : n <= 4 ? 96 : 72;
      const minAw = mob ? W - 56 : o.portrait ? 540 : 620;
      const aw = Math.max(W - PN_PAD - (n - 1) * cw - PN_SOON_W - PN_GAP * n, minAw);
      return { W, cw, aw, mob };
    };

    // Bordes que se desvanecen solo del lado donde hay más contenido
    const edges = () => {
      const x = scroller.scrollLeft, max = scroller.scrollWidth - scroller.clientWidth;
      const f = scroller.clientWidth < 600 ? '18px' : '40px';
      scroller.style.setProperty('--fl', x > 2 ? f : '0px');
      scroller.style.setProperty('--fr', max - x > 2 ? f : '0px');
    };
    scroller.addEventListener('scroll', edges, { passive: true });

    const fit = () => {
      const { cw, aw, mob } = metrics();
      grid.classList.toggle('mob', mob);
      scroller.style.touchAction = mob ? 'pan-y' : ''; // celular: el deslizamiento horizontal lo maneja el carrusel
      grid.style.width = ((n - 1) * cw + aw + PN_SOON_W + PN_GAP * n + PN_PAD) + 'px';
      grid.style.setProperty('--aw', aw + 'px');
      grid.style.setProperty('--cols', items.map((_, i) => (i === state.sel ? aw : cw) + 'px').join(' ') + ' ' + PN_SOON_W + 'px');
      // Móvil: la altura se ajusta al contenido del disco abierto (si no, los botones quedan fuera de vista)
      if (mob) {
        const on = grid.querySelectorAll('.pn-panel')[state.sel];
        const l = on && on.querySelector('.pn-left'), r = on && on.querySelector('.pn-right');
        if (l && r) grid.style.height = Math.max(460, l.offsetHeight + r.offsetHeight + 14 + 32 + 4) + 'px';
      } else grid.style.height = '';
      edges();
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fit());

    // Desplazamiento suave (misma curva y duración que la apertura del panel)
    let raf = 0;
    const stopScroll = () => cancelAnimationFrame(raf);
    ['wheel', 'touchstart', 'pointerdown'].forEach(ev => scroller.addEventListener(ev, stopScroll, { passive: true }));
    const revealSelected = instant => {
      const { W, cw, aw } = metrics();
      const max = scroller.scrollWidth - W;
      const left = state.sel * (cw + PN_GAP);
      const target = Math.max(0, Math.min(max, left - Math.max(0, (W - aw) / 2)));
      stopScroll();
      const from = scroller.scrollLeft, d = target - from;
      if (instant || PN_REDUCE || Math.abs(d) < 2) { scroller.scrollLeft = target; return; }
      const t0 = performance.now(), dur = 600;
      const step = now => {
        const k = Math.min(1, (now - t0) / dur);
        scroller.scrollLeft = from + d * (1 - Math.pow(1 - k, 5)); // easeOutQuint
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    // Celular: el dedo arrastra el carrusel y, al soltar, pasa al disco anterior o siguiente
    let sw = null, swiped = false;
    scroller.addEventListener('pointerdown', ev => {
      if (ev.pointerType === 'mouse' || scroller.clientWidth >= 600) return;
      stopScroll();
      sw = { id: ev.pointerId, x: ev.clientX, left: scroller.scrollLeft, moved: false, v: 0, lx: ev.clientX, lt: performance.now() };
    });
    scroller.addEventListener('pointermove', ev => {
      if (!sw || ev.pointerId !== sw.id) return;
      const dx = ev.clientX - sw.x;
      if (!sw.moved) { if (Math.abs(dx) < 8) return; sw.moved = true; try { scroller.setPointerCapture(sw.id); } catch (e) {} }
      scroller.scrollLeft = sw.left - dx;
      const now = performance.now();
      sw.v = 0.7 * sw.v + 0.3 * (ev.clientX - sw.lx) / Math.max(1, now - sw.lt);
      sw.lx = ev.clientX; sw.lt = now;
    });
    const endSwipe = (ev, cancelled) => {
      if (!sw || ev.pointerId !== sw.id) return;
      const s0 = sw; sw = null;
      if (!s0.moved) return;
      swiped = true; setTimeout(() => { swiped = false; }, 0);
      const dx = ev.clientX - s0.x;
      const dir = cancelled ? 0 : (Math.abs(s0.v) > 0.35 ? -Math.sign(s0.v) : Math.abs(dx) > 40 ? -Math.sign(dx) : 0);
      const to = Math.max(0, Math.min(n - 1, state.sel + dir));
      if (to !== state.sel) select(to); else revealSelected(false);
    };
    scroller.addEventListener('pointerup', ev => endSwipe(ev, false));
    scroller.addEventListener('pointercancel', ev => endSwipe(ev, true));
    scroller.addEventListener('click', ev => { if (swiped) { ev.stopPropagation(); ev.preventDefault(); } }, true);

    pnFits.set(wrap, fit);

    const select = (i, instant) => {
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
      revealSelected(instant);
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
    select(state.sel, true);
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
/* Todas las reglas llevan el prefijo ".bm " (más específico) y restablecen lo básico, para que
   restos de versiones viejas de panels.css que hayan quedado publicadas no desarmen la ventana. */
.bm { position: fixed; inset: 0; z-index: 2000; background: rgba(26,18,9,0.72); display: flex; align-items: center; justify-content: center; padding: 16px; box-sizing: border-box; overflow: hidden; }
.bm .bm-box { position: relative; display: block; flex: none; gap: 0; width: 100%; max-width: 540px; max-height: 100%; overflow-x: hidden; overflow-y: auto; box-sizing: border-box; padding: 30px 32px 26px; background: var(--ink,#1a1209); color: var(--paper,#fafafa); border: 0; box-shadow: 8px 8px 0 var(--accent,#c8440a); }
.bm .bm-close { position: absolute; top: 6px; right: 8px; width: 44px; height: 44px; padding: 0; background: none; border: 0; cursor: pointer; font-size: 1.1rem; color: var(--paper,#fafafa); }
.bm .bm-close:hover { color: #f0a070; }
.bm .bm-cta { margin: 0 0 20px; padding: 0 34px 0 0; border: 0; font-family: var(--font-title,'Special Elite',serif); font-weight: 400; font-size: 1.5rem; line-height: 1.2; color: var(--paper,#fafafa); }
.bm .bm-pay { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 16px 30px; margin: 0; }
.bm .bm-label { display: block; width: auto; min-width: 0; margin: 0 0 6px; font-family: var(--font-short,'Courier Prime',monospace); font-size: 0.75rem; letter-spacing: 0.15em; text-transform: uppercase; color: #cfc6b6; }
.bm .bm-price { display: block; font-family: var(--font-title,'Special Elite',serif); font-size: 2rem; line-height: 1; }
.bm .bm-aliasrow { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.bm .bm-alias { display: inline-block; padding: 6px 14px; border: 2px dashed var(--paper,#fafafa); font-family: var(--font-ui,'Courier Prime',monospace); font-size: 1.2rem; letter-spacing: 0.04em; color: var(--paper,#fafafa); }
.bm .bm-step { margin: 16px 0 0; font-family: var(--font-short,'Courier Prime',monospace); font-size: 1rem; line-height: 1.5; color: var(--paper,#fafafa); }
.bm .bm-shipping { margin: 8px 0 0; padding: 0 0 16px; border: 0; border-bottom: 1px solid rgba(250,250,250,0.3); font-family: var(--font-short,'Courier Prime',monospace); font-size: 0.9rem; line-height: 1.5; color: #d9d0c0; }
.bm .bm-contact { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 14px; margin: 16px 0 0; }
.bm .bm-mail { font-family: var(--font-ui,'Courier Prime',monospace); font-size: 0.9rem; color: var(--paper,#fafafa); border-bottom: 1px solid var(--paper,#fafafa); text-decoration: none; overflow-wrap: anywhere; }
.bm .bm-mail:hover { color: #f0a070; border-color: #f0a070; }
.bm .pn-btn { font-family: var(--font-ui,'Courier Prime',monospace); font-size: 0.78rem; letter-spacing: 0.1em; text-transform: uppercase; text-align: center; text-decoration: none; padding: 10px 16px; cursor: pointer; border: 2px solid var(--paper,#fafafa); background: var(--paper,#fafafa); color: var(--ink,#1a1209); box-shadow: none; transition: background 0.15s, color 0.15s, border-color 0.15s; }
.bm .pn-btn:hover { background: var(--accent,#c8440a); border-color: var(--accent,#c8440a); color: var(--paper,#fafafa); }
/* Copiar reserva el ancho de "Copiar" y de "¡Copiado!": al cambiar el texto no se mueve nada */
.bm .bm-copy { display: inline-grid; }
.bm .bm-copy > span { grid-area: 1 / 1; }
.bm .bm-copy-b { visibility: hidden; }
.bm .bm-copy.done .bm-copy-a { visibility: hidden; }
.bm .bm-copy.done .bm-copy-b { visibility: visible; }
.bm .bm-link { display: inline-block; margin-top: 16px; background: transparent; color: var(--paper,#fafafa); }
.bm .bm-link:hover { background: var(--paper,#fafafa); border-color: var(--paper,#fafafa); color: var(--ink,#1a1209); }
@media (max-width: 640px) {
  .bm { padding: 12px; }
  .bm .bm-box { padding: 22px 18px 18px; box-shadow: 5px 5px 0 var(--accent,#c8440a); }
  .bm .bm-cta { font-size: 1.2rem; margin-bottom: 16px; padding-right: 30px; }
  .bm .bm-pay { gap: 12px 18px; }
  .bm .bm-price { font-size: 1.7rem; }
  .bm .bm-alias { font-size: 1.05rem; padding: 5px 10px; }
  .bm .bm-step { font-size: 0.92rem; margin-top: 14px; }
  .bm .bm-shipping { font-size: 0.82rem; padding-bottom: 12px; }
  .bm .bm-contact { margin-top: 12px; }
  .bm .bm-mail { font-size: 0.85rem; }
}
/* Pantallas bajas (celular en horizontal, ventanas chicas): todo más compacto para que entre sin scroll */
@media (max-height: 560px) {
  .bm .bm-box { padding: 16px 20px 12px; }
  .bm .bm-cta { font-size: 1.05rem; margin-bottom: 10px; }
  .bm .bm-price { font-size: 1.4rem; }
  .bm .bm-alias { font-size: 0.95rem; padding: 3px 8px; }
  .bm .pn-btn { padding: 6px 12px; }
  .bm .bm-step { margin-top: 8px; font-size: 0.85rem; }
  .bm .bm-shipping { margin-top: 4px; padding-bottom: 8px; font-size: 0.78rem; }
  .bm .bm-contact { margin-top: 8px; }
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
  // opts: { item (usa titulo y precio), alias, email }
  function openBuy(opts) {
    ensureBuyStyles();
    const it = opts.item;
    const opener = document.activeElement;
    const box = document.createElement('div');
    box.className = 'bm';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', it.titulo || '');
    box.innerHTML = `
      <div class="bm-box">
        <button class="bm-close" type="button" aria-label="${esc(t('fanzineClose'))}">✕</button>
        <p class="bm-cta">${esc(t('fanzineBuyPre'))}</p>
        <div class="bm-pay">
          ${it.precio ? `<div><span class="bm-label">${esc(t('fanzinePrice'))}</span><span class="bm-price">${esc(it.precio)}</span></div>` : ''}
          <div><span class="bm-label">${esc(t('fanzineAlias'))}</span><div class="bm-aliasrow"><span class="bm-alias">${esc(opts.alias)}</span><button class="pn-btn bm-copy" type="button" data-track="copiar-alias" aria-live="polite"><span class="bm-copy-a">${esc(t('fanzineCopy'))}</span><span class="bm-copy-b">${esc(t('fanzineCopied'))}</span></button></div></div>
        </div>
        <p class="bm-step">${esc(t('fanzineSendProof'))}</p>
        <p class="bm-shipping">${esc(t('fanzineShipping'))}</p>
        <div class="bm-contact"><span class="bm-label">${esc(t('fanzineContact'))}</span><a class="bm-mail" data-track="mail-fanzine" href="mailto:${esc(opts.email)}">${esc(opts.email)}</a></div>
        ${it.comprar ? `<a class="pn-btn bm-link" data-track="link-compra" href="${esc(it.comprar)}" target="_blank" rel="noopener">${esc(t('fanzineBuyLink'))} →</a>` : ''}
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
        copyBtn.classList.add('done');
        setTimeout(() => copyBtn.classList.remove('done'), 1800);
      }
    });

    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    document.body.appendChild(box);
    box.querySelector('.bm-close').focus();
  }

  window.JevelPanels = { t, esc, currentLang, pick, loadJSON, showError, getDescripcion, asset, makePanels, openCover, openBuy };
})();
