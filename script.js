// ===========================
// JEVEL — script.js
// Language switcher + scroll reveals
// ===========================

// ---- TRANSLATIONS ----
const translations = {
  es: {
    tagline: "Jevel es un sello independiente de música ídish y klezmer.",
    newRelease: "nuevo lanzamiento",
    listenBandcamp: "Escuchar en Bandcamp →",
    releaseDesc: "Una sesión klezmer en Buenos Aires, 2024.",
    listenNow: "Escuchar ahora",
    playlistLabel: "Discoteca Jevel",
    playlistTitle: "Descubrí nuestra playlist",
    playlistDesc: "Las novedades de nuestro catálogo en Bandcamp.",
    playlistBtn: "Escuchar",
    navHero: "Inicio",
    navRelease: "Lanzamiento",
    navPlaylist: "Playlist",
    navCatalog: "Catálogo",
    navGame: "Juego",
    navContact: "Contacto",
    gameLabel: "el juego",
    gameDesc1: "Inspirado en la <em>folk lid</em> de Mark Markovich Warshawsky, <strong>Oyfn Pripetshik: El Juego</strong> es una manera entretenida de practicar el alef-beys.",
    gameDesc2: "Con tres niveles de dificultad y desafíos personalizables, avanzás a tu ritmo.",
    feat1: "Vocales",
    feat2: "Diptongos",
    feat3: "Consonantes",
    feat4: "Grupos de consonantes",
    feat5: "Finales",
    feat6: "Loshn-Koydesh",
    feat7: "Cuadrada / Cursiva",
    playBtn: "Jugar",
    contactLabel: "Links y contacto",
    catalogLabel: "catálogo",
    recordboxLoading: "Cargando...",
    recordboxEmpty: "✦ &nbsp; Próximamente",
    comingSoon: "Próximamente ✦",
    ariaPlay: "Reproducir",
    ariaPause: "Pausar",
    ariaListenBandcamp: "Escuchar en Bandcamp",
    ariaListenPlaylist: "Escuchar playlist en Bandcamp",
    ariaSections: "Secciones",
    loadError: "No se pudo cargar el contenido. Probá de nuevo.",
    retry: "Reintentar",
    pageDiscosLabel: "Jevel Discos",
    pageDiscosTitle: "Discografía",
    tabReviews: "Reseñas",
    tabBlog: "Blog",
    noReviews: "✦ &nbsp; Sin reseñas aún",
    noPosts: "✦ &nbsp; Sin entradas aún",
    readLink: "Leer →",
    readMore: "Leer más →",
    readLess: "Leer menos ↑",
    reviewOf: "re:",
    catNota: "Nota",
    catCronica: "Crónica",
    catEntrevista: "Entrevista",
    catEditorial: "Editorial",
    fanzineBuyPre: "Pedí tu copia física o comprá la versión digital",
    fanzineAlias: "Alias para pagar",
    fanzineContact: "Contacto",
    fanzineCopy: "Copiar",
    fanzineCopied: "¡Copiado!",
    fanzinePrice: "Precio",
    fanzineBuyLink: "Ir al link de compra",
    fanzineSendProof: "Mandá un mail con el comprobante y te mandamos tu ejemplar.",
    fanzineShipping: "Si querés el ejemplar físico, tenés que pagar el envío. Si no, te lo mandamos en digital.",
    fanzineTeaser: "Todos los números de nuestros fanzines, en Di Poyk.",
    fanzineBtn: "Ver los fanzines",
    reviewLink: "Reseña →",
    pressAndBlog: "Prensa & Blog",
    navFanzine: "Fanzines",
    fanzineLabel: "fanzine",
    fanzineBuy: "Comprar",
    fanzineDl: "Descargar PDF",
    fanzineView: "Ver portada",
    fanzineClose: "Cerrar",
    fanzineSold: "Agotado",
    fanzineIssue: "Número",
    fanzinePrev: "Número anterior",
    fanzineNext: "Número siguiente",
    catalogPrev: "Disco anterior",
    catalogNext: "Disco siguiente",
    footerLocation: "Buenos Aires, Argentina",
    reviewPrefix: "✦ Reseña:",
  },
  en: {
    tagline: "Jevel is an independent Yiddish and klezmer music label.",
    newRelease: "new release",
    listenBandcamp: "Listen on Bandcamp →",
    releaseDesc: "A klezmer session in Buenos Aires, 2024.",
    listenNow: "Listen now",
    playlistLabel: "Discoteca Jevel",
    playlistTitle: "Discover our playlist",
    playlistDesc: "The latest from our catalogue, on Bandcamp.",
    playlistBtn: "Listen",
    navHero: "Home",
    navRelease: "Release",
    navPlaylist: "Playlist",
    navCatalog: "Catalogue",
    navGame: "Game",
    navContact: "Contact",
    gameLabel: "the game",
    gameDesc1: "Inspired by the <em>folk lid</em> by Mark Markovich Warshawsky, <strong>Oyfn Pripetshik: The Game</strong> is a fun way to practice the alef-beys.",
    gameDesc2: "With three difficulty levels and customizable challenges, you progress at your own pace.",
    feat1: "Vowels",
    feat2: "Diphthongs",
    feat3: "Consonants",
    feat4: "Consonant clusters",
    feat5: "Finals",
    feat6: "Loshn-Koydesh",
    feat7: "Square / Cursive",
    playBtn: "Play",
    contactLabel: "Links & contact",
    catalogLabel: "catalogue",
    recordboxLoading: "Loading...",
    recordboxEmpty: "✦ &nbsp; Coming soon",
    comingSoon: "Coming soon ✦",
    ariaPlay: "Play",
    ariaPause: "Pause",
    ariaListenBandcamp: "Listen on Bandcamp",
    ariaListenPlaylist: "Listen to the playlist on Bandcamp",
    ariaSections: "Sections",
    loadError: "Could not load the content. Please try again.",
    retry: "Try again",
    pageDiscosLabel: "Jevel Records",
    pageDiscosTitle: "Discography",
    tabReviews: "Reviews",
    tabBlog: "Blog",
    noReviews: "✦ &nbsp; No reviews yet",
    noPosts: "✦ &nbsp; No posts yet",
    readLink: "Read →",
    readMore: "Read more →",
    readLess: "Read less ↑",
    reviewOf: "re:",
    catNota: "Note",
    catCronica: "Chronicle",
    catEntrevista: "Interview",
    catEditorial: "Editorial",
    fanzineBuyPre: "Order your physical copy or buy the digital version",
    fanzineAlias: "Payment alias",
    fanzineContact: "Contact",
    fanzineCopy: "Copy",
    fanzineCopied: "Copied!",
    fanzinePrice: "Price",
    fanzineBuyLink: "Go to purchase link",
    fanzineSendProof: "Send us an email with the payment receipt and we'll send you your copy.",
    fanzineShipping: "If you want the physical copy, you'll need to pay for shipping. Otherwise, we'll send you the digital version.",
    fanzineTeaser: "Every issue of our fanzines, at Di Poyk.",
    fanzineBtn: "See the fanzines",
    reviewLink: "Review →",
    pressAndBlog: "Press & Blog",
    navFanzine: "Fanzines",
    fanzineLabel: "fanzine",
    fanzineBuy: "Buy",
    fanzineDl: "Download PDF",
    fanzineView: "View cover",
    fanzineClose: "Close",
    fanzineSold: "Sold out",
    fanzineIssue: "Issue",
    fanzinePrev: "Previous issue",
    fanzineNext: "Next issue",
    catalogPrev: "Previous record",
    catalogNext: "Next record",
    footerLocation: "Buenos Aires, Argentina",
    reviewPrefix: "✦ Review:",
  },
  pt: {
    tagline: "Jevel é um selo independente de música ídiche e klezmer.",
    newRelease: "novo lançamento",
    listenBandcamp: "Ouvir no Bandcamp →",
    releaseDesc: "Uma sessão klezmer em Buenos Aires, 2024.",
    listenNow: "Ouvir agora",
    playlistLabel: "Discoteca Jevel",
    playlistTitle: "Descubra nossa playlist",
    playlistDesc: "As novidades do nosso catálogo, no Bandcamp.",
    playlistBtn: "Ouvir",
    navHero: "Início",
    navRelease: "Lançamento",
    navPlaylist: "Playlist",
    navCatalog: "Catálogo",
    navGame: "Jogo",
    navContact: "Contato",
    gameLabel: "o jogo",
    gameDesc1: "Inspirado na <em>folk lid</em> de Mark Markovich Warshawsky, <strong>Oyfn Pripetshik: O Jogo</strong> é uma forma divertida de praticar o alef-beys.",
    gameDesc2: "Com três níveis de dificuldade e desafios personalizáveis, você avança no seu ritmo.",
    feat1: "Vogais",
    feat2: "Ditongos",
    feat3: "Consoantes",
    feat4: "Grupos de consoantes",
    feat5: "Finais",
    feat6: "Loshn-Koydesh",
    feat7: "Quadrada / Cursiva",
    playBtn: "Jogar",
    contactLabel: "Links e contato",
    catalogLabel: "catálogo",
    recordboxLoading: "Carregando...",
    recordboxEmpty: "✦ &nbsp; Em breve",
    comingSoon: "Em breve ✦",
    ariaPlay: "Reproduzir",
    ariaPause: "Pausar",
    ariaListenBandcamp: "Ouvir no Bandcamp",
    ariaListenPlaylist: "Ouvir a playlist no Bandcamp",
    ariaSections: "Seções",
    loadError: "Não foi possível carregar o conteúdo. Tente novamente.",
    retry: "Tentar novamente",
    pageDiscosLabel: "Jevel Discos",
    pageDiscosTitle: "Discografia",
    tabReviews: "Resenhas",
    tabBlog: "Blog",
    noReviews: "✦ &nbsp; Ainda sem resenhas",
    noPosts: "✦ &nbsp; Ainda sem posts",
    readLink: "Ler →",
    readMore: "Ler mais →",
    readLess: "Ler menos ↑",
    reviewOf: "re:",
    catNota: "Nota",
    catCronica: "Crônica",
    catEntrevista: "Entrevista",
    catEditorial: "Editorial",
    fanzineBuyPre: "Peça a sua cópia física ou compre a versão digital",
    fanzineAlias: "Alias para pagar",
    fanzineContact: "Contato",
    fanzineCopy: "Copiar",
    fanzineCopied: "Copiado!",
    fanzinePrice: "Preço",
    fanzineBuyLink: "Ir ao link de compra",
    fanzineSendProof: "Mande um e-mail com o comprovante e nós enviamos o seu exemplar.",
    fanzineShipping: "Se você quiser o exemplar físico, precisa pagar o frete. Caso contrário, enviamos a versão digital.",
    fanzineTeaser: "Todos os números dos nossos fanzines, no Di Poyk.",
    fanzineBtn: "Ver os fanzines",
    reviewLink: "Resenha →",
    pressAndBlog: "Imprensa & Blog",
    navFanzine: "Fanzines",
    fanzineLabel: "fanzine",
    fanzineBuy: "Comprar",
    fanzineDl: "Baixar PDF",
    fanzineView: "Ver capa",
    fanzineClose: "Fechar",
    fanzineSold: "Esgotado",
    fanzineIssue: "Número",
    fanzinePrev: "Número anterior",
    fanzineNext: "Próximo número",
    catalogPrev: "Disco anterior",
    catalogNext: "Próximo disco",
    footerLocation: "Buenos Aires, Argentina",
    reviewPrefix: "✦ Resenha:",
  }
};

// Idioma activo desde el primer momento, para que los mensajes que se dibujen
// antes de DOMContentLoaded (ej. un error de red) ya salgan traducidos.
(function () {
  let saved = 'es';
  try { saved = localStorage.getItem('jevel-language') || 'es'; } catch (e) {}
  window._jevelT = translations[saved] || translations.es;
})();

// ---- LANGUAGE SWITCHER ----
function setLanguage(lang) {

  const t = translations[lang];
  window._jevelT = t;

  if (!t) return;

  // Update all elements with data-i18n attribute
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (t[key] !== undefined) {
      el.innerHTML = t[key];
    } else {
    }
  });

  // aria-label traducibles: <button data-i18n-aria="ariaPlay">
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria');
    if (t[key] !== undefined) el.setAttribute('aria-label', t[key]);
  });

  // Título de la pestaña: <html data-title-key="pageDiscosTitle">
  const titleKey = document.documentElement.getAttribute('data-title-key');
  if (titleKey && t[titleKey] !== undefined) document.title = t[titleKey].replace(/<[^>]*>/g, '') + ' · Jevel';

  // Update active language button
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
  });

  // Set document language
  document.documentElement.lang = lang === 'pt' ? 'pt' : lang === 'en' ? 'en' : 'es';

  // Save preference to localStorage
  localStorage.setItem('jevel-language', lang);

  // Avisar al resto de la página (ej: descripciones de discos cargadas desde
  // data.json) que el idioma cambió, para que puedan re-renderizar su propio
  // contenido dinámico sin tener que recargar la página.
  document.dispatchEvent(new CustomEvent('jevel:langchange', { detail: { lang } }));

}

function setupLangSwitcher() {

  const buttons = document.querySelectorAll('.lang-btn');

  buttons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const lang = btn.getAttribute('data-lang');
      setLanguage(lang);
    });
  });

  // Restore saved language preference
  const savedLang = localStorage.getItem('jevel-language') || 'es';
  setLanguage(savedLang);
}

// ---- SCROLL REVEAL ----
function setupReveal() {
  const selectors = [
    '.release-inner',
    '.release-info',
    '.game-text',
    '.game-visual',
    '.contact-item',
  ];

  selectors.forEach(selector => {
    document.querySelectorAll(selector).forEach(el => {
      el.classList.add('reveal');
    });
  });

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.dataset.revealIndex || 0) * 70;
          setTimeout(() => entry.target.classList.add('visible'), delay);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.dataset.revealIndex = i % 5;
    observer.observe(el);
  });
}

// ---- COVER PARALLAX TILT ----
function setupTilt() {
  const cover = document.querySelector('.cover-wrap');
  if (!cover) return;

  cover.addEventListener('mousemove', e => {
    const rect = cover.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    cover.style.transform = `translate(${-x * 6}px, ${-y * 6}px) rotate(${x * 2}deg)`;
  });

  cover.addEventListener('mouseleave', () => {
    cover.style.transition = 'transform 0.5s cubic-bezier(0.22,1,0.36,1), box-shadow 0.2s';
    cover.style.transform = '';
    setTimeout(() => { cover.style.transition = ''; }, 500);
  });
}


// ---- AUDIO PLAYER ----
function setupAudio() {
  const btn = document.getElementById('audioPlayBtn');
  const audio = document.getElementById('audioPlayer');
  if (!btn || !audio) return;

  const label = playing => {
    const t = window._jevelT || {};
    btn.setAttribute('aria-label', (playing ? t.ariaPause : t.ariaPlay) || (playing ? 'Pausar' : 'Reproducir'));
    btn.setAttribute('data-i18n-aria', playing ? 'ariaPause' : 'ariaPlay');
  };

  btn.addEventListener('click', () => {
    if (audio.paused) {
      const playPromise = audio.play();
      const on = () => { btn.classList.add('playing'); label(true); };
      if (playPromise !== undefined) playPromise.then(on).catch(() => {});
      else on();
    } else {
      audio.pause();
      btn.classList.remove('playing');
      label(false);
    }
  });

  audio.addEventListener('ended', () => {
    btn.classList.remove('playing');
    label(false);
  });
}

// ---- SECTION DOT-NAV (scroll-spy) ----
function setupDotNav() {
  const navItems = document.querySelectorAll('.dot-nav-item');
  if (!navItems.length) return;

  const sections = Array.from(navItems)
    .map(item => document.getElementById(item.dataset.section))
    .filter(Boolean);


  const setActive = (id) => {
    navItems.forEach(item => {
      item.classList.toggle('active', item.dataset.section === id);
    });
  };

  // La sección activa es la última cuyo borde superior ya pasó una línea de referencia.
  // La línea baja de ~35% de la ventana (arriba de todo) hasta el 100% (al final de la
  // página), así TODAS las secciones se activan en algún momento, por cortas que sean,
  // incluidas las últimas, que no pueden llegar a subir hasta la mitad de la pantalla.
  let current = null;
  const update = () => {
    const doc = document.documentElement;
    const max = Math.max(0, doc.scrollHeight - window.innerHeight);
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    const line = window.innerHeight * (0.35 + 0.65 * progress);
    let id = sections[0].id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= line) id = section.id;
    }
    if (max > 0 && window.scrollY >= max - 4) id = sections[sections.length - 1].id;
    if (id !== current) { current = id; setActive(id); }
  };

  // Al hacer clic en un punto, ese punto queda marcado hasta que la persona vuelva a
  // mover la página por su cuenta (si no, una sección corta cedería el lugar a la siguiente)
  let lockId = null, lockY = null, settleTimer = 0;
  const armSettle = () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => { lockY = window.scrollY; }, 200);
  };
  const release = () => { lockId = null; lockY = null; clearTimeout(settleTimer); };
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      lockId = item.dataset.section; lockY = null;
      current = lockId; setActive(lockId);
      armSettle();
    });
  });
  ['wheel', 'touchmove', 'keydown'].forEach(ev => window.addEventListener(ev, release, { passive: true }));

  let ticking = false;
  const onScroll = () => {
    if (lockId) {
      if (lockY === null) armSettle();
      else if (Math.abs(window.scrollY - lockY) > 30) release();
    }
    if (lockId || ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { if (!lockId) update(); });
  update();

  setupDotNavAutoHide(document.getElementById('dotNav'));
}

// Oculta el menú de puntos mientras tape contenido (texto, imágenes, botones,
// paneles, bordes...). Muestrea varios puntos del área que ocupa el menú y mira
// qué hay debajo; los contenedores de ancho completo (secciones) no cuentan.
function setupDotNavAutoHide(nav) {
  if (!nav || !document.elementsFromPoint) return;

  const MEDIA = /^(img|video|canvas|svg|iframe|picture|button|input|textarea|select)$/i;
  const intersects = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

  function paintsOver(el, area) {
    if (nav.contains(el) || el === document.documentElement || el === document.body) return false;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.opacity === '0') return false;
    if (MEDIA.test(el.tagName)) return true;

    // Texto: se compara contra el rectángulo real de cada línea escrita
    for (const node of el.childNodes) {
      if (node.nodeType === 3 && node.textContent.trim()) {
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) if (intersects(r, area)) return true;
      }
    }

    // Cajas visibles (borde, fondo o sombra), salvo contenedores de ancho completo
    if (el.getBoundingClientRect().width < window.innerWidth * 0.95) {
      const hasBorder = ['Top', 'Right', 'Bottom', 'Left'].some(s =>
        parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none');
      const bg = cs.backgroundColor;
      const hasBg = bg && bg !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(bg);
      if (hasBorder || hasBg || cs.backgroundImage !== 'none' || cs.boxShadow !== 'none') return true;
    }
    return false;
  }

  function overlapsContent() {
    const r = nav.getBoundingClientRect();
    const area = { left: r.left - 4, right: r.right + 4, top: r.top - 4, bottom: r.bottom + 4 };
    const xs = [0.1, 0.5, 0.9].map(f => area.left + (area.right - area.left) * f);
    const ys = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map(f => area.top + (area.bottom - area.top) * f);
    for (const x of xs) {
      for (const y of ys) {
        if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) continue;
        for (const el of document.elementsFromPoint(x, y)) {
          if (paintsOver(el, area)) return true;
        }
      }
    }
    return false;
  }

  let last = null;
  const update = () => {
    const hide = overlapsContent();
    if (hide !== last) { nav.classList.toggle('is-hidden', hide); last = hide; }
  };

  let ticking = false;
  const schedule = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  document.addEventListener('jevel:langchange', schedule);
  // Los paneles se animan y las secciones cambian de alto sin disparar scroll:
  // se revisa solo cuando termina una transición o cambia el alto de la página
  document.addEventListener('transitionend', schedule, true);
  document.addEventListener('transitioncancel', schedule, true);
  window.addEventListener('load', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  update();
}

// ---- SELECTOR DE IDIOMA: visible solo sobre el hero ----
// Queda fijo mientras el hero (o el encabezado, en páginas sin hero) está en
// pantalla y se oculta en cuanto se sale de él; reaparece al volver arriba.
function setupLangAutoHide() {
  const sw = document.querySelector('.lang-switcher');
  const anchor = document.getElementById('hero') || document.querySelector('.page-header');
  if (!sw || !anchor) return;

  const update = () => {
    const inHero = anchor.getBoundingClientRect().bottom > sw.getBoundingClientRect().bottom;
    sw.classList.toggle('is-hidden', !inHero);
  };

  let ticking = false;
  const schedule = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
}

// ---- ENCABEZADO / PIE COMPARTIDOS ----
// Las páginas internas (discos, prensa, dipoyk) declaran solo
//   <div class="lang-switcher" data-auto></div>   y   <footer class="footer" data-auto></footer>
// y acá se completan, para no copiar el mismo HTML en cada página.
function setupSharedChrome() {
  document.querySelectorAll('.lang-switcher[data-auto]').forEach(el => {
    if (el.children.length) return;
    el.innerHTML =
      '<button class="lang-btn" data-lang="es" data-track="idioma/es" aria-label="Español"><span class="lb-full">Español</span><span class="lb-short" aria-hidden="true">ES</span></button>' +
      '<button class="lang-btn" data-lang="pt" data-track="idioma/pt" aria-label="Português"><span class="lb-full">Português</span><span class="lb-short" aria-hidden="true">PT</span></button>' +
      '<button class="lang-btn" data-lang="en" data-track="idioma/en" aria-label="English"><span class="lb-full">English</span><span class="lb-short" aria-hidden="true">EN</span></button>';
  });
  document.querySelectorAll('footer.footer[data-auto]').forEach(el => {
    if (el.children.length) return;
    el.innerHTML =
      '<div class="footer-divider"></div>' +
      '<p class="footer-text">© 2026 Jevel · <span data-i18n="footerLocation">Buenos Aires, Argentina</span></p>';
  });
}

// ---- MÉTRICAS (GoatCounter: sin cookies, sin datos personales) ----
// 1) Creá una cuenta gratis en https://www.goatcounter.com y elegí un código
//    (ej. "jeveldiscos" → https://jeveldiscos.goatcounter.com).
// 2) Pegalo acá. Mientras esté vacío, no se carga nada ni se registra nada.
// Se cuentan las visitas y los clics en cualquier elemento con data-track="nombre".
const ANALYTICS = { goatcounter: 'jevel' }; // → https://jevel.goatcounter.com

function track(name) {
  try {
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({ path: name, title: name, event: true });
    }
  } catch (e) { /* las métricas nunca deben romper la página */ }
}
window.JevelTrack = track;

function setupAnalytics() {
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-track]');
    if (el) track(el.getAttribute('data-track'));
  }, true);

  if (!ANALYTICS.goatcounter) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://' + ANALYTICS.goatcounter + '.goatcounter.com/count');
  document.head.appendChild(s);
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  setupSharedChrome();
  setupLangSwitcher();
  setupAnalytics();
  setupReveal();
  setupTilt();
  setupAudio();
  setupDotNav();
  setupLangAutoHide();
});
