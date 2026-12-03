/* =========================================================
   Portfolio — Aristide Cédric Bassolé
   Interactions, galeries, accessibilité et motion design
   ========================================================= */
(function () {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const pad2 = (n) => String(n).padStart(2, '0');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = motionQuery.matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches && navigator.maxTouchPoints === 0 && window.innerWidth > 900;

  const store = {
    get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch (e) {} },
    sessionGet(key) { try { return sessionStorage.getItem(key); } catch (e) { return null; } },
    sessionSet(key, value) { try { sessionStorage.setItem(key, value); } catch (e) {} }
  };

  /* ====================== SPLIT TEXT ====================== */
  function splitWords(element) {
    const words = [];
    const walk = (node, target) => {
      node.childNodes.forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (/^\s+$/.test(part)) target.appendChild(document.createTextNode(part));
            else if (part.length) {
              const wrap = document.createElement('span');
              wrap.className = 'w';
              const inner = document.createElement('span');
              inner.className = 'wi';
              inner.textContent = part;
              wrap.appendChild(inner);
              target.appendChild(wrap);
              words.push(inner);
            }
          });
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          const clone = child.cloneNode(false);
          target.appendChild(clone);
          walk(child, clone);
        }
      });
    };
    const fragment = document.createDocumentFragment();
    walk(element, fragment);
    element.textContent = '';
    element.appendChild(fragment);
    words.forEach((word, i) => word.style.setProperty('--d', (i * 0.05) + 's'));
    return words;
  }

  if (!reduceMotion) {
    $$('[data-split]').forEach((heading) => splitWords(heading));
  }

  /* ====================== LOADER ====================== */
  const loader = $('#loader');
  const loaderNum = $('#loaderNum');
  const loaderBar = $('#loaderBar');
  let loaderFinished = false;

  function finishLoading() {
    if (loaderFinished) return;
    loaderFinished = true;
    document.body.classList.remove('is-loading');
    document.body.classList.add('loaded');
    if (loader) {
      loader.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => loader.remove(), 1200);
    }
  }

  const alreadySeen = store.sessionGet('ac-seen') === '1';
  if (!loader || reduceMotion || alreadySeen) {
    if (loader) loader.remove();
    finishLoading();
  } else {
    store.sessionSet('ac-seen', '1');
    const start = performance.now();
    const duration = 900;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      if (loaderNum) loaderNum.textContent = pad2(Math.round(eased * 100));
      if (loaderBar) loaderBar.style.width = (eased * 100) + '%';
      if (progress < 1) requestAnimationFrame(tick);
      else finishLoading();
    };
    requestAnimationFrame(tick);
    window.setTimeout(finishLoading, 2400);
  }

  /* ====================== THEME ====================== */
  const themeBtn = $('#themeBtn');
  const themeMeta = $('meta[name="theme-color"]');

  function paintThemeButton() {
    if (!themeBtn) return;
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-pressed', String(dark));
    themeBtn.setAttribute('aria-label', dark ? 'Passer au thème clair' : 'Passer au thème sombre');
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#0d1018' : '#f9f8f5');
  }
  paintThemeButton();

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      document.documentElement.setAttribute('data-theme', dark ? 'light' : 'dark');
      store.set('ac-theme', dark ? 'light' : 'dark');
      paintThemeButton();
    });
  }

  /* ====================== HORLOGE ====================== */
  const clockFormatter = (() => {
    try {
      return new Intl.DateTimeFormat('fr-FR', {
        hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Ouagadougou'
      });
    } catch (e) {
      return null;
    }
  })();

  function updateClocks() {
    const now = new Date();
    let time;
    if (clockFormatter) time = clockFormatter.format(now);
    else time = pad2(now.getUTCHours()) + ':' + pad2(now.getUTCMinutes());
    ['clock', 'clock2', 'clock3', 'clock4'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = time;
    });
  }
  updateClocks();
  window.setInterval(updateClocks, 30000);

  /* ====================== FOCUS UTILS ====================== */
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

  function focusable(container) {
    return $$(FOCUSABLE, container).filter((el) => el.getClientRects().length > 0 && !el.hasAttribute('hidden'));
  }

  function trapTab(container, event) {
    if (event.key !== 'Tab') return;
    const items = focusable(container);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const pageRegions = [$('#main'), $('.header'), $('.footer')].filter(Boolean);
  function lockBackground(locked) {
    pageRegions.forEach((region) => {
      if (locked) region.setAttribute('inert', '');
      else region.removeAttribute('inert');
    });
  }

  /* ====================== MENU MOBILE ====================== */
  const menuToggle = $('#menuToggle');
  const mobileNav = $('#mobileNav');

  function setMenu(open) {
    if (!menuToggle || !mobileNav) return;
    mobileNav.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      setMenu(!mobileNav.classList.contains('open'));
    });
    $$('a', mobileNav).forEach((link) => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('pointerdown', (event) => {
      if (!mobileNav.classList.contains('open')) return;
      if (event.target.closest('.header')) return;
      setMenu(false);
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1120) setMenu(false);
    }, { passive: true });
  }

  /* ====================== RECHERCHE ====================== */
  const searchOverlay = $('#searchOverlay');
  const searchBtn = $('#searchBtn');
  const searchInput = $('#searchInput');
  const searchResults = $('#searchResults');
  const searchLinks = searchResults ? $$('a', searchResults) : [];
  let searchReturnFocus = null;

  function visibleSearchLinks() {
    return searchLinks.filter((link) => link.style.display !== 'none');
  }

  function filterSearch(query) {
    const q = query.trim().toLowerCase();
    let shown = 0;
    searchLinks.forEach((link) => {
      const match = !q || link.textContent.toLowerCase().includes(q);
      link.style.display = match ? '' : 'none';
      if (match) shown++;
    });
    const hint = searchResults ? $('.search-hint', searchResults) : null;
    if (hint) hint.style.display = q ? 'none' : '';
    let empty = searchResults ? $('.search-empty', searchResults) : null;
    if (!shown && q) {
      if (!empty) {
        empty = document.createElement('p');
        empty.className = 'search-empty';
        searchResults.appendChild(empty);
      }
      empty.textContent = 'Aucun résultat pour « ' + q + ' »';
    } else if (empty) {
      empty.remove();
    }
  }

  function openSearch() {
    if (!searchOverlay || searchOverlay.classList.contains('open')) return;
    if (lightbox && lightbox.classList.contains('open')) return;
    setMenu(false);
    searchReturnFocus = document.activeElement;
    searchOverlay.classList.add('open');
    searchOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('search-open');
    if (searchBtn) searchBtn.setAttribute('aria-expanded', 'true');
    if (searchInput) searchInput.value = '';
    filterSearch('');
    lockBackground(true);
    window.setTimeout(() => searchInput && searchInput.focus(), 60);
  }

  function closeSearch() {
    if (!searchOverlay || !searchOverlay.classList.contains('open')) return;
    searchOverlay.classList.remove('open');
    searchOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('search-open');
    if (searchBtn) searchBtn.setAttribute('aria-expanded', 'false');
    lockBackground(false);
    if (searchReturnFocus && typeof searchReturnFocus.focus === 'function') searchReturnFocus.focus();
    searchReturnFocus = null;
  }

  if (searchBtn) searchBtn.addEventListener('click', openSearch);
  if (searchOverlay) {
    searchOverlay.addEventListener('click', (event) => {
      if (event.target === searchOverlay) closeSearch();
    });
    searchOverlay.addEventListener('keydown', (event) => {
      trapTab(searchOverlay, event);
      const links = visibleSearchLinks();
      if (!links.length) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        const current = links.indexOf(document.activeElement);
        links[Math.min(current + 1, links.length - 1)].focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        const current = links.indexOf(document.activeElement);
        if (current <= 0) searchInput && searchInput.focus();
        else links[current - 1].focus();
      }
    });
  }
  searchLinks.forEach((link) => link.addEventListener('click', () => closeSearch()));
  if (searchInput) searchInput.addEventListener('input', (event) => filterSearch(event.target.value));

  /* ====================== REVEALS ====================== */
  const revealTargets = $$('.reveal, [data-split]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach((el) => io.observe(el));
    window.setTimeout(() => revealTargets.forEach((el) => el.classList.add('in-view')), 2600);
  } else {
    revealTargets.forEach((el) => el.classList.add('in-view'));
  }

  /* ====================== SCROLL : progression, nav, parallaxe ====================== */
  const header = $('.header');
  const progressBar = $('#scrollProgress');
  const navLinks = $$('.nav a');
  const sections = $$('section[id]');
  const parallaxEl = $('[data-parallax]');
  let scrollTicking = false;

  function onScroll() {
    const y = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) progressBar.style.setProperty('--p', String(docHeight > 0 ? Math.min(Math.max(y / docHeight, 0), 1) : 0));
    if (header) header.classList.toggle('scrolled', y > 8);

    let current = '';
    sections.forEach((section) => {
      if (y >= section.offsetTop - 150) current = section.id;
    });
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === '#' + current;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });

    if (!reduceMotion && parallaxEl) {
      parallaxEl.style.setProperty('--py', Math.min(y * 0.055, 36).toFixed(2) + 'px');
    }
    scrollTicking = false;
  }

  function requestScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(onScroll);
    }
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll, { passive: true });
  onScroll();

  /* ====================== CURSEUR ====================== */
  const cursor = $('#cursor');
  if (cursor && finePointer && !reduceMotion) {
    document.body.classList.add('has-cursor');
    let mouseX = -100, mouseY = -100, cursorX = -100, cursorY = -100;
    window.addEventListener('pointermove', (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      cursor.style.opacity = '1';
      cursor.classList.toggle('is-hover', !!event.target.closest('a, button, .result-card, .skill-card, .pf, .project-card, .pg-stage, .channel, summary'));
    }, { passive: true });
    document.addEventListener('pointerleave', () => { cursor.style.opacity = '0'; });
    const follow = () => {
      cursorX += (mouseX - cursorX) * 0.2;
      cursorY += (mouseY - cursorY) * 0.2;
      cursor.style.transform = 'translate3d(' + cursorX.toFixed(2) + 'px,' + cursorY.toFixed(2) + 'px,0)';
      requestAnimationFrame(follow);
    };
    follow();
  }

  /* ====================== FILTRES PROJETS ====================== */
  const filterButtons = $$('.pf');
  const projectItems = $$('#projectGrid > article');
  const filterStatus = $('#filterStatus');

  function applyFilter(filter) {
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    let visible = 0;
    projectItems.forEach((item) => {
      const show = filter === 'all' || item.dataset.cat === filter;
      item.hidden = !show;
      if (show) visible++;
    });
    if (filterStatus) filterStatus.textContent = visible + ' projet' + (visible > 1 ? 's' : '') + ' affiché' + (visible > 1 ? 's' : '');
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => applyFilter(button.dataset.filter || 'all'));
  });
  applyFilter('all');

  /* ====================== DONNÉES GALERIES ====================== */
  const SELECTION = [
    { base: 'assets/galerie/ceremonie-officielle', w: 1300, h: 866, cat: 'Institutionnel', caption: 'Cérémonie officielle · Ouagadougou', alt: 'Cérémonie officielle — reportage institutionnel' },
    { base: 'assets/galerie/portrait-beaute', w: 866, h: 1300, cat: 'Studio', caption: 'Portrait beauté · direction artistique', alt: 'Portrait studio beauté en lumière douce' },
    { base: 'assets/galerie/grand-rassemblement', w: 1300, h: 731, cat: 'Drone', caption: 'Grand rassemblement · vue aérienne', alt: 'Grand rassemblement filmé par drone' },
    { base: 'assets/galerie/live-sur-scene', w: 1162, h: 1300, cat: 'Concert', caption: 'Live sur scène · festival', alt: 'Artiste en concert sur scène' },
    { base: 'assets/galerie/ceremonie-promotion', w: 1300, h: 866, cat: 'Institutionnel', caption: 'Cérémonie de promotion · armée', alt: 'Cérémonie de promotion militaire' },
    { base: 'assets/galerie/details-ceremonie', w: 866, h: 1300, cat: 'Mariage', caption: 'Détails de cérémonie · mariage', alt: 'Détails de décoration de mariage' },
    { base: 'assets/galerie/mariage-vu-du-ciel', w: 1300, h: 975, cat: 'Drone', caption: 'Mariée · vue du ciel', alt: 'Mariée photographiée par drone' },
    { base: 'assets/galerie/mode-direction', w: 900, h: 1300, cat: 'Studio', caption: 'Mode & direction artistique', alt: 'Portrait mode en studio' },
    { base: 'assets/galerie/scene-et-lumieres', w: 1300, h: 729, cat: 'Concert', caption: 'Scène & lumières · concert', alt: 'Scène de concert et jeux de lumières' },
    { base: 'assets/galerie/tenue-traditionnelle', w: 912, h: 1300, cat: 'Culture', caption: 'Tenue traditionnelle · portrait', alt: 'Femme en tenue traditionnelle burkinabè' },
    { base: 'assets/galerie/forces-de-defense', w: 866, h: 1300, cat: 'Portrait', caption: 'Forces de défense · portrait', alt: 'Portrait d’un membre des forces de défense' },
    { base: 'assets/galerie/couple-traditionnel', w: 879, h: 1300, cat: 'Culture', caption: 'Couple en tenue traditionnelle', alt: 'Couple en tenue traditionnelle' }
  ];

  const FILO = [
    { base: 'assets/filo/01-relations-publiques', w: 921, h: 1300, cat: 'Bookcamp FILO', caption: 'Relations Publiques en Afrique', alt: 'Participante présentant l’ouvrage « Relations Publiques en Afrique »' },
    { base: 'assets/filo/02-lecture', w: 867, h: 1300, cat: 'Bookcamp FILO', caption: 'Lecture · gros plan', alt: 'Lecture d’un ouvrage, gros plan sur les pages' },
    { base: 'assets/filo/03-prise-de-notes', w: 1300, h: 867, cat: 'Bookcamp FILO', caption: 'Prise de notes · atelier', alt: 'Participant prenant des notes pendant un atelier' },
    { base: 'assets/filo/04-partage-de-livres', w: 867, h: 1300, cat: 'Bookcamp FILO', caption: 'Partage de livres', alt: 'Mains échangeant une pile de livres' },
    { base: 'assets/filo/05-lecture-en-plein-air', w: 867, h: 1300, cat: 'Bookcamp FILO', caption: 'Lecture en plein air', alt: 'Homme lisant allongé dans l’herbe' },
    { base: 'assets/filo/06-lecture-au-parc', w: 867, h: 1300, cat: 'Bookcamp FILO', caption: 'Lecture au parc · noir & blanc', alt: 'Femme lisant sur une balançoire, en noir et blanc' }
  ];

  const srcFor = (item, width) => item.base + '-' + width + '.webp';
  const SIZES = '(max-width: 640px) 88vw, (max-width: 1200px) 82vw, 1040px';

  /* ====================== LIGHTBOX ====================== */
  const lightbox = $('#lightbox');
  const lbImage = $('#lbImage');
  const lbCaption = $('#lbCaption');
  const lbCount = $('#lbCount');
  let lbGallery = null;
  let lbIndex = 0;
  let lbReturnFocus = null;
  let lbResume = false;

  function paintLightbox() {
    if (!lbGallery) return;
    const item = lbGallery.items[lbIndex];
    if (lbImage) {
      lbImage.srcset = srcFor(item, 700) + ' 700w, ' + srcFor(item, 1300) + ' 1300w';
      lbImage.sizes = '92vw';
      lbImage.src = srcFor(item, 1300);
      lbImage.alt = item.alt;
    }
    if (lbCaption) lbCaption.textContent = (item.cat ? item.cat + ' — ' : '') + item.caption;
    if (lbCount) lbCount.textContent = pad2(lbIndex + 1) + ' / ' + pad2(lbGallery.items.length);
    [1, -1].forEach((offset) => {
      const nextItem = lbGallery.items[(lbIndex + offset + lbGallery.items.length) % lbGallery.items.length];
      const preload = new Image();
      preload.src = srcFor(nextItem, 700);
    });
  }

  function openLightbox(gallery, index, trigger) {
    if (!lightbox || !gallery) return;
    lbGallery = gallery;
    lbIndex = (index + gallery.items.length) % gallery.items.length;
    lbReturnFocus = trigger || document.activeElement;
    lbResume = !gallery.userPaused;
    paintLightbox();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-open');
    lockBackground(true);
    gallery.pause();
    window.setTimeout(() => {
      const closeButton = $('#lbClose');
      if (closeButton) closeButton.focus();
    }, 40);
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-open');
    lockBackground(false);
    if (lbResume && lbGallery) lbGallery.restart();
    if (lbReturnFocus && typeof lbReturnFocus.focus === 'function') lbReturnFocus.focus();
    lbReturnFocus = null;
    lbGallery = null;
  }

  function lbStep(direction) {
    if (!lbGallery) return;
    lbIndex = (lbIndex + direction + lbGallery.items.length) % lbGallery.items.length;
    lbGallery.go(lbIndex, { silent: true });
    lbGallery.pause();
    paintLightbox();
  }

  if (lightbox) {
    $('#lbClose')?.addEventListener('click', closeLightbox);
    $('#lbPrev')?.addEventListener('click', () => lbStep(-1));
    $('#lbNext')?.addEventListener('click', () => lbStep(1));
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    lightbox.addEventListener('keydown', (event) => {
      trapTab(lightbox, event);
      if (event.key === 'ArrowRight') { event.preventDefault(); lbStep(1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); lbStep(-1); }
      if (event.key === 'Home') { event.preventDefault(); lbIndex = 0; lbGallery.go(0, { silent: true }); lbGallery.pause(); paintLightbox(); }
      if (event.key === 'End') { event.preventDefault(); lbIndex = lbGallery.items.length - 1; lbGallery.go(lbIndex, { silent: true }); lbGallery.pause(); paintLightbox(); }
    });

    let lbStartX = 0, lbStartY = 0, lbDragging = false;
    lightbox.addEventListener('pointerdown', (event) => {
      if (event.target.closest('button')) return;
      lbStartX = event.clientX; lbStartY = event.clientY; lbDragging = true;
    });
    lightbox.addEventListener('pointerup', (event) => {
      if (!lbDragging) return;
      lbDragging = false;
      const dx = event.clientX - lbStartX;
      const dy = event.clientY - lbStartY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) lbStep(dx < 0 ? 1 : -1);
    });
    lightbox.addEventListener('pointercancel', () => { lbDragging = false; });
  }

  /* ====================== MOTEUR DE GALERIE ====================== */
  function createGallery(root, items, options) {
    if (!root || !items.length) return null;
    const opts = options || {};
    const stage = $('[data-stage]', root);
    const image = $('[data-image]', root);
    const backdrop = $('[data-backdrop]', root);
    const catEl = $('[data-cat]', root);
    const captionEl = $('[data-caption]', root);
    const countEl = $('[data-count]', root);
    const totalEl = $('[data-total]', root);
    const dotsEl = $('[data-dots]', root);
    const barEl = $('[data-bar]', root);
    const statusEl = $('[data-status]', root);
    const playBtn = $('[data-play]', root);
    const delay = opts.delay || 6500;
    const state = { index: 0, inView: false, hover: false, userPaused: false, raf: null, start: 0, fade: 0 };
    let dots = [];

    if (totalEl) totalEl.textContent = pad2(items.length);

    if (dotsEl) {
      items.forEach((item, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', 'Photo ' + (i + 1) + ' : ' + item.caption);
        button.addEventListener('click', () => go(i, { announce: true }));
        dotsEl.appendChild(button);
      });
      dots = $$('button', dotsEl);
    }

    function applyStageHeight() {
      if (!stage) return;
      const item = items[state.index];
      const portrait = item.h > item.w;
      const mobile = window.innerWidth <= 720;
      let height;
      if (mobile) height = portrait ? 'clamp(320px, 60svh, 540px)' : 'clamp(210px, 32svh, 300px)';
      else height = portrait ? 'clamp(380px, 62vh, 660px)' : 'clamp(300px, 46vh, 520px)';
      stage.style.setProperty('--stage-h', height);
    }

    function paint(index) {
      const item = items[index];
      if (image) {
        image.srcset = srcFor(item, 700) + ' 700w, ' + srcFor(item, 1300) + ' 1300w';
        image.sizes = SIZES;
        image.src = srcFor(item, 1300);
        image.alt = item.alt;
        image.setAttribute('width', String(item.w));
        image.setAttribute('height', String(item.h));
      }
      if (backdrop) backdrop.style.backgroundImage = 'url("' + srcFor(item, 700) + '")';
      if (catEl && item.cat) catEl.textContent = item.cat;
      if (captionEl) captionEl.textContent = item.caption;
      if (countEl) countEl.textContent = pad2(index + 1);
      applyStageHeight();
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === index);
        if (i === index) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }

    function shouldPlay() {
      return state.inView && !state.hover && !state.userPaused && !reduceMotion && !document.hidden;
    }

    function tick(now) {
      if (!barEl) return;
      const progress = Math.min((now - state.start) / delay, 1);
      barEl.style.width = (progress * 100) + '%';
      if (progress < 1) state.raf = requestAnimationFrame(tick);
      else go(state.index + 1, { announce: false });
    }

    function restart() {
      if (state.raf) cancelAnimationFrame(state.raf);
      state.start = performance.now();
      if (barEl) barEl.style.width = '0%';
      if (shouldPlay()) state.raf = requestAnimationFrame(tick);
    }

    function pause() {
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = null;
    }

    function announce(index) {
      if (!statusEl) return;
      const item = items[index];
      statusEl.textContent = 'Photo ' + (index + 1) + ' sur ' + items.length + ' : ' + item.caption;
    }

    function go(index, config) {
      const settings = config || {};
      const target = ((index % items.length) + items.length) % items.length;
      state.index = target;
      state.token = (state.token || 0) + 1;
      const token = state.token;
      if (settings.announce) announce(target);
      window.clearTimeout(state.fade);

      if (reduceMotion) {
        paint(target);
        if (!settings.silent) restart();
        return;
      }

      const item = items[target];
      const preload = new Image();
      let committed = false;
      const commit = () => {
        if (committed || token !== state.token) return;
        committed = true;
        image.classList.add('is-changing');
        state.fade = window.setTimeout(() => {
          if (token !== state.token) return;
          paint(target);
          requestAnimationFrame(() => image.classList.remove('is-changing'));
        }, 150);
        if (!settings.silent) restart();
      };
      preload.onload = commit;
      preload.onerror = commit;
      preload.srcset = srcFor(item, 700) + ' 700w, ' + srcFor(item, 1300) + ' 1300w';
      preload.sizes = SIZES;
      preload.src = srcFor(item, 1300);
      if (preload.complete) commit();
      window.setTimeout(commit, 600);
    }

    function next(config) { go(state.index + 1, config); }
    function prev(config) { go(state.index - 1, config); }

    function setPlayButton() {
      if (!playBtn) return;
      const paused = state.userPaused || reduceMotion;
      playBtn.textContent = paused ? '▶' : '❚❚';
      playBtn.setAttribute('aria-pressed', String(paused));
      playBtn.setAttribute('aria-label', paused ? 'Lancer le diaporama' : 'Mettre en pause le diaporama');
      playBtn.disabled = reduceMotion;
      playBtn.hidden = reduceMotion;
    }

    if (stage && image) {
      paint(0);
      setPlayButton();

      image.addEventListener('load', () => {
        [1, 2].forEach((offset) => {
          const nextItem = items[(state.index + offset) % items.length];
          const preload = new Image();
          preload.src = srcFor(nextItem, 700);
        });
      });

      $('[data-next]', root)?.addEventListener('click', (event) => { event.stopPropagation(); next({ announce: true }); });
      $('[data-prev]', root)?.addEventListener('click', (event) => { event.stopPropagation(); prev({ announce: true }); });
      $('[data-zoom]', root)?.addEventListener('click', (event) => {
        event.stopPropagation();
        openLightbox(gallery, state.index, event.currentTarget);
      });

      if (playBtn) {
        playBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          state.userPaused = !state.userPaused;
          setPlayButton();
          if (state.userPaused) pause();
          else restart();
        });
      }

      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            state.inView = entry.isIntersecting;
            if (state.inView) restart();
            else pause();
          });
        }, { threshold: 0.25 }).observe(stage);
      } else {
        state.inView = true;
        restart();
      }

      stage.addEventListener('pointerenter', () => { state.hover = true; pause(); });
      stage.addEventListener('pointerleave', () => { state.hover = false; restart(); });
      stage.addEventListener('focusin', () => { state.hover = true; pause(); });
      stage.addEventListener('focusout', () => { state.hover = false; restart(); });

      stage.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') { event.preventDefault(); next({ announce: true }); }
        if (event.key === 'ArrowLeft') { event.preventDefault(); prev({ announce: true }); }
        if (event.key === 'Home') { event.preventDefault(); go(0, { announce: true }); }
        if (event.key === 'End') { event.preventDefault(); go(items.length - 1, { announce: true }); }
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openLightbox(gallery, state.index, stage);
        }
      });

      let startX = 0, startY = 0, dragging = false, swiped = false;
      stage.addEventListener('pointerdown', (event) => {
        if (event.target.closest('.pg-nav, .pg-zoom, .pg-play')) return;
        startX = event.clientX; startY = event.clientY; dragging = true; swiped = false;
      });
      stage.addEventListener('pointerup', (event) => {
        if (!dragging) return;
        dragging = false;
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          swiped = true;
          if (dx < 0) next({ announce: true }); else prev({ announce: true });
        }
      });
      stage.addEventListener('pointercancel', () => { dragging = false; });
      stage.addEventListener('click', (event) => {
        if (swiped) { swiped = false; return; }
        if (event.target.closest('.pg-nav, .pg-zoom, .pg-play')) return;
        openLightbox(gallery, state.index, stage);
      });

      let resizeTimer = null;
      window.addEventListener('resize', () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(applyStageHeight, 150);
      }, { passive: true });
    }

    const gallery = {
      items,
      next,
      prev,
      go,
      pause,
      restart,
      get index() { return state.index; },
      get userPaused() { return state.userPaused; }
    };
    return gallery;
  }

  const selectionGallery = createGallery($('[data-gallery="selection"]'), SELECTION);
  const filoGallery = createGallery($('[data-gallery="filo"]'), FILO, { delay: 7000 });

  document.addEventListener('visibilitychange', () => {
    [selectionGallery, filoGallery].forEach((gallery) => {
      if (!gallery) return;
      if (document.hidden) gallery.pause();
      else gallery.restart();
    });
  });

  /* ====================== RACCOURCIS CLAVIER ====================== */
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (lightbox && lightbox.classList.contains('open')) { closeLightbox(); return; }
      if (searchOverlay && searchOverlay.classList.contains('open')) { closeSearch(); return; }
      if (mobileNav && mobileNav.classList.contains('open')) { setMenu(false); return; }
    }
    const activeTag = document.activeElement ? document.activeElement.tagName : '';
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(activeTag);
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearch();
    } else if (event.key === '/' && !typing && !(lightbox && lightbox.classList.contains('open'))) {
      event.preventDefault();
      openSearch();
    }
  });

  /* ====================== FORMULAIRE ====================== */
  const form = $('#contactForm');
  const formStatus = $('#formStatus');
  const CONTACT_EMAIL = 'aristidecedricbassole@gmail.com';

  function setFieldError(input, errorEl, invalid) {
    if (!input) return;
    input.setAttribute('aria-invalid', String(invalid));
    if (errorEl) errorEl.hidden = !invalid;
  }

  if (form) {
    const nameInput = $('#cf-name');
    const emailInput = $('#cf-email');
    const messageInput = $('#cf-message');
    const nameError = $('#cf-name-error');
    const emailError = $('#cf-email-error');
    const messageError = $('#cf-message-error');

    [nameInput, emailInput, messageInput].forEach((input) => {
      if (!input) return;
      input.addEventListener('input', () => {
        input.setAttribute('aria-invalid', 'false');
        const error = input === nameInput ? nameError : input === emailInput ? emailError : messageError;
        if (error) error.hidden = true;
        if (formStatus) formStatus.textContent = '';
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const message = messageInput ? messageInput.value.trim() : '';
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      const nameInvalid = name.length < 2;
      const messageInvalid = message.length < 10;

      setFieldError(nameInput, nameError, nameInvalid);
      setFieldError(emailInput, emailError, !emailValid);
      setFieldError(messageInput, messageError, messageInvalid);

      if (nameInvalid || !emailValid || messageInvalid) {
        const firstInvalid = nameInvalid ? nameInput : !emailValid ? emailInput : messageInput;
        if (firstInvalid) firstInvalid.focus();
        if (formStatus) formStatus.textContent = '';
        return;
      }

      const type = $('#cf-type') ? $('#cf-type').value : 'Projet';
      const body = [
        'Nom : ' + name,
        'E-mail : ' + email,
        'Type : ' + type,
        '',
        message
      ].join('\n');
      const mailto = 'mailto:' + CONTACT_EMAIL +
        '?subject=' + encodeURIComponent('[Portfolio] ' + type) +
        '&body=' + encodeURIComponent(body);

      if (formStatus) {
        formStatus.textContent = 'Votre messagerie s’ouvre avec le message prêt à envoyer. Si rien ne se passe, écrivez à ' + CONTACT_EMAIL + '.';
      }
      window.location.href = mailto;
    });
  }

  /* ====================== ANNÉE ====================== */
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ====================== PRÉFÉRENCE DE MOUVEMENT ====================== */
  const onMotionChange = (event) => {
    reduceMotion = event.matches;
    [selectionGallery, filoGallery].forEach((gallery) => {
      if (gallery) gallery.restart();
    });
  };
  if (typeof motionQuery.addEventListener === 'function') motionQuery.addEventListener('change', onMotionChange);
  else if (typeof motionQuery.addListener === 'function') motionQuery.addListener(onMotionChange);
})();
