(function () {
  'use strict';

  window.Portfolio = window.Portfolio || {};

  var state = {
    themeBound: false,
    navBound: false,
    revealBound: false,
    filtersBound: false,
    modalBound: false,
    clipboardBound: false
  };

  function t(key, fallback) {
    if (window.Portfolio && typeof window.Portfolio.t === 'function') {
      var translated = window.Portfolio.t(key);
      if (translated && translated !== key) {
        return translated;
      }
    }
    return fallback;
  }

  function getCurrentLang() {
    if (window.Portfolio && typeof window.Portfolio.getLang === 'function') {
      var lang = window.Portfolio.getLang();
      if (lang) {
        return lang;
      }
    }
    return document.documentElement.lang || 'pt-BR';
  }

  function prefersReducedMotion() {
    return Boolean(
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function showToast(message, type) {
    var region = document.getElementById('toast-region');
    if (!region || !message) {
      return;
    }

    var safeType = typeof type === 'string' && /^[a-z0-9_-]+$/i.test(type)
      ? type.toLowerCase()
      : 'info';

    while (region.children.length >= 3) {
      if (region.firstElementChild) {
        region.removeChild(region.firstElementChild);
      } else {
        break;
      }
    }

    var toast = document.createElement('div');
    toast.className = 'toast toast-' + safeType;
    toast.textContent = String(message);
    region.appendChild(toast);

    var dismissDelay = 3200;
    var exitDelay = prefersReducedMotion() ? 0 : 280;

    window.setTimeout(function () {
      if (!toast.parentNode) {
        return;
      }
      if (exitDelay === 0) {
        toast.parentNode.removeChild(toast);
        return;
      }
      toast.classList.add('is-leaving');
      window.setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, exitDelay);
    }, dismissDelay);
  }

  function initTheme() {
    var toggleBtn = document.getElementById('theme-toggle');
    var metaTheme = document.querySelector('meta[name="theme-color"]');

    function getTheme() {
      return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    }

    function syncThemeUI(theme) {
      if (metaTheme) {
        metaTheme.setAttribute('content', theme === 'light' ? '#f8fafc' : '#0b1220');
      }
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
      }
    }

    syncThemeUI(getTheme());

    if (!toggleBtn || state.themeBound) {
      return;
    }
    state.themeBound = true;

    toggleBtn.addEventListener('click', function () {
      var next = getTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;

      try {
        window.localStorage.setItem('portfolio-theme', next);
      } catch (err) {
        // Ignora erro de armazenamento em modos restritos/file://
      }

      syncThemeUI(next);

      var msg = next === 'light'
        ? t('toast.themeLight', 'Tema claro ativado')
        : t('toast.themeDark', 'Tema escuro ativado');
      showToast(msg, 'info');

      window.dispatchEvent(
        new CustomEvent('portfolio:themechange', { detail: { theme: next } })
      );
    });
  }

  function initNav() {
    if (state.navBound) {
      return;
    }
    state.navBound = true;

    // Menu mobile
    var menuBtn = document.getElementById('mobile-menu-btn');
    var mobileMenu = document.getElementById('mobile-menu');

    if (menuBtn && mobileMenu) {
      var setMenuOpen = function (isOpen) {
        mobileMenu.hidden = !isOpen;
        menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      };

      var isMenuOpen = function () {
        return !mobileMenu.hidden;
      };

      setMenuOpen(false);

      menuBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        setMenuOpen(!isMenuOpen());
      });

      mobileMenu.addEventListener('click', function (event) {
        var link = event.target.closest('a[href^="#"]');
        if (link) {
          setMenuOpen(false);
        }
      });

      document.addEventListener('click', function (event) {
        if (!isMenuOpen()) {
          return;
        }
        if (
          !mobileMenu.contains(event.target) &&
          !menuBtn.contains(event.target)
        ) {
          setMenuOpen(false);
        }
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && isMenuOpen()) {
          setMenuOpen(false);
          menuBtn.focus();
        }
      });

      window.addEventListener('resize', function () {
        if (window.innerWidth > 900 && isMenuOpen()) {
          setMenuOpen(false);
        }
      }, { passive: true });
    }

    // Scroll spy nas seções principais
    var sectionIds = [
      'certificacoes',
      'competencias',
      'projetos',
      'repositorios',
      'trajetoria',
      'contato'
    ];
    var sections = [];
    for (var i = 0; i < sectionIds.length; i++) {
      var el = document.getElementById(sectionIds[i]);
      if (el) {
        sections.push(el);
      }
    }

    var navLinks = document.querySelectorAll('.nav-link');

    function setActiveNav(activeId) {
      for (var j = 0; j < navLinks.length; j++) {
        var link = navLinks[j];
        var href = link.getAttribute('href');
        var isActive = Boolean(activeId && href === '#' + activeId);
        link.classList.toggle('is-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    }

    if (sections.length > 0 && navLinks.length > 0 && 'IntersectionObserver' in window) {
      var ratios = {};

      var spyObserver = new IntersectionObserver(function (entries) {
        for (var k = 0; k < entries.length; k++) {
          var entry = entries[k];
          ratios[entry.target.id] = entry.isIntersecting ? entry.intersectionRatio : 0;
        }

        var bestId = null;
        var bestRatio = 0;

        for (var m = 0; m < sections.length; m++) {
          var id = sections[m].id;
          var r = ratios[id] || 0;
          if (r > bestRatio) {
            bestRatio = r;
            bestId = id;
          }
        }

        if (bestId) {
          setActiveNav(bestId);
        } else if (window.scrollY < 160) {
          setActiveNav(null);
        }
      }, {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 0.85]
      });

      for (var s = 0; s < sections.length; s++) {
        spyObserver.observe(sections[s]);
      }
    }

    // Fallback da barra de progresso de leitura
    var progressBar = document.getElementById('reading-progress');
    var supportsScrollTimeline =
      window.CSS &&
      typeof window.CSS.supports === 'function' &&
      window.CSS.supports('animation-timeline: scroll()');

    if (progressBar && (!supportsScrollTimeline || prefersReducedMotion())) {
      var ticking = false;

      var updateProgress = function () {
        var doc = document.documentElement;
        var maxScroll = doc.scrollHeight - window.innerHeight;
        var progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
        if (progress < 0) {
          progress = 0;
        } else if (progress > 1) {
          progress = 1;
        }
        doc.style.setProperty('--scroll-progress', progress.toFixed(4));
        ticking = false;
      };

      var onScrollOrResize = function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateProgress);
        }
      };

      updateProgress();
      window.addEventListener('scroll', onScrollOrResize, { passive: true });
      window.addEventListener('resize', onScrollOrResize, { passive: true });
    }
  }

  function initReveal() {
    var targets = document.querySelectorAll('.reveal');
    if (targets.length === 0) {
      return;
    }

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      for (var i = 0; i < targets.length; i++) {
        targets[i].classList.add('is-visible');
      }
      return;
    }

    if (state.revealBound) {
      return;
    }
    state.revealBound = true;

    document.documentElement.classList.add('js-reveal-ready');

    var observer = new IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j++) {
        var entry = entries[j];
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -30px 0px'
    });

    var vh = window.innerHeight || document.documentElement.clientHeight || 800;

    for (var k = 0; k < targets.length; k++) {
      var el = targets[k];
      var rect = el.getBoundingClientRect();
      if (rect.top < vh + 40 && rect.bottom > -40) {
        el.classList.add('is-visible');
      } else {
        observer.observe(el);
      }
    }
  }

  function wireFilterGroup(filtersId, sectionId) {
    var filtersEl = document.getElementById(filtersId);
    var sectionEl = document.getElementById(sectionId);
    if (!filtersEl || !sectionEl) {
      return;
    }

    var buttons = filtersEl.querySelectorAll('button[data-filter]');
    if (buttons.length === 0) {
      return;
    }

    var emptyEl = sectionEl.querySelector('.filter-empty');

    function applyFilter(filterValue, revealMatches) {
      var normalizedFilter = (filterValue || 'all').toLowerCase();

      for (var i = 0; i < buttons.length; i++) {
        var btn = buttons[i];
        var btnVal = (btn.getAttribute('data-filter') || 'all').toLowerCase();
        btn.setAttribute('aria-pressed', btnVal === normalizedFilter ? 'true' : 'false');
      }

      var cards = sectionEl.querySelectorAll('[data-category]');
      var visibleCount = 0;

      for (var j = 0; j < cards.length; j++) {
        var card = cards[j];
        var rawCats = (card.getAttribute('data-category') || '').toLowerCase().trim();
        var cats = rawCats ? rawCats.split(/\s+/) : [];
        var matches = normalizedFilter === 'all' || cats.indexOf(normalizedFilter) !== -1;

        card.classList.toggle('is-hidden-filter', !matches);
        if (matches) {
          visibleCount++;
          if (revealMatches) {
            card.classList.add('is-visible');
          }
        }
      }

      if (emptyEl) {
        emptyEl.hidden = visibleCount > 0;
      }
    }

    filtersEl.addEventListener('click', function (event) {
      var btn = event.target.closest('button[data-filter]');
      if (!btn || !filtersEl.contains(btn)) {
        return;
      }
      applyFilter(btn.getAttribute('data-filter'), true);
    });

    // Sincroniza estado inicial sem forçar reveal dos itens ainda abaixo da dobra
    var initialFilter = 'all';
    for (var k = 0; k < buttons.length; k++) {
      if (buttons[k].getAttribute('aria-pressed') === 'true') {
        initialFilter = buttons[k].getAttribute('data-filter') || 'all';
        break;
      }
    }
    applyFilter(initialFilter, false);
  }

  function initFilters() {
    if (state.filtersBound) {
      return;
    }
    state.filtersBound = true;

    wireFilterGroup('competencias-filters', 'competencias');
    wireFilterGroup('projetos-filters', 'projetos');
  }

  function appendArchSvg(container, svgMarkup) {
    if (!svgMarkup || typeof window.DOMParser !== 'function') {
      return;
    }
    try {
      var parser = new window.DOMParser();
      var doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
      if (doc.querySelector('parsererror')) {
        return;
      }
      var svgEl = doc.documentElement;
      if (svgEl && svgEl.nodeName && svgEl.nodeName.toLowerCase() === 'svg') {
        container.appendChild(document.importNode(svgEl, true));
      }
    } catch (err) {
      // Falha silenciosa se o navegador não conseguir processar o SVG
    }
  }

  function initProjectModals() {
    var modal = document.getElementById('project-modal');
    if (!modal || state.modalBound) {
      return;
    }
    state.modalBound = true;

    var titleEl = document.getElementById('project-modal-title');
    var categoryEl = document.getElementById('project-modal-category');
    var bodyEl = document.getElementById('project-modal-body');
    var closeBtn = document.getElementById('project-modal-close');

    var lastFocusedElement = null;
    var activeProjectId = null;

    function isModalOpen() {
      return Boolean(modal.open || modal.hasAttribute('open'));
    }

    function renderProject(projectId) {
      var projects = window.Portfolio && window.Portfolio.projectsData;
      if (!projects || !projects[projectId]) {
        return false;
      }

      var lang = getCurrentLang();
      var projectEntry = projects[projectId];
      var data = projectEntry[lang] || projectEntry['pt-BR'] || projectEntry.en;
      if (!data) {
        return false;
      }

      var isEn = lang === 'en';

      if (titleEl) {
        titleEl.textContent = data.title || '';
      }
      if (categoryEl) {
        categoryEl.textContent = data.categoryLabel || '';
      }

      if (!bodyEl) {
        return true;
      }

      while (bodyEl.firstChild) {
        bodyEl.removeChild(bodyEl.firstChild);
      }

      // Contexto
      if (data.context) {
        var ctxSection = document.createElement('section');
        ctxSection.className = 'modal-section';

        var ctxHeading = document.createElement('h3');
        ctxHeading.textContent = t(
          'modal.context',
          isEn ? 'Context & Challenge' : 'Contexto & Desafio'
        );

        var ctxPara = document.createElement('p');
        ctxPara.textContent = data.context;

        ctxSection.appendChild(ctxHeading);
        ctxSection.appendChild(ctxPara);
        bodyEl.appendChild(ctxSection);
      }

      // Stack
      if (Array.isArray(data.stack) && data.stack.length > 0) {
        var stackSection = document.createElement('section');
        stackSection.className = 'modal-section';

        var stackHeading = document.createElement('h3');
        stackHeading.textContent = t(
          'modal.stack',
          isEn ? 'Stack' : 'Stack utilizada'
        );

        var tagsWrap = document.createElement('div');
        tagsWrap.className = 'tags modal-tags';

        for (var i = 0; i < data.stack.length; i++) {
          var tag = document.createElement('span');
          tag.className = 'tag';
          tag.textContent = data.stack[i];
          tagsWrap.appendChild(tag);
        }

        stackSection.appendChild(stackHeading);
        stackSection.appendChild(tagsWrap);
        bodyEl.appendChild(stackSection);
      }

      // Arquitetura (SVG estático definido localmente em js/projects-data.js)
      if (data.architectureSvg) {
        var archSection = document.createElement('section');
        archSection.className = 'modal-section';

        var archHeading = document.createElement('h3');
        archHeading.textContent = t(
          'modal.architecture',
          isEn ? 'Architecture & Flow' : 'Arquitetura & Fluxo'
        );

        var archWrap = document.createElement('div');
        archWrap.className = 'modal-arch';
        appendArchSvg(archWrap, data.architectureSvg);

        archSection.appendChild(archHeading);
        archSection.appendChild(archWrap);
        bodyEl.appendChild(archSection);
      }

      // Resultados
      if (Array.isArray(data.results) && data.results.length > 0) {
        var resultsSection = document.createElement('section');
        resultsSection.className = 'modal-section';

        var resultsHeading = document.createElement('h3');
        resultsHeading.textContent = t(
          'modal.results',
          isEn ? 'Key Deliverables & Results' : 'Principais Entregas & Resultados'
        );

        var list = document.createElement('ul');
        list.className = 'modal-results';

        for (var j = 0; j < data.results.length; j++) {
          var li = document.createElement('li');
          li.textContent = data.results[j];
          list.appendChild(li);
        }

        resultsSection.appendChild(resultsHeading);
        resultsSection.appendChild(list);
        bodyEl.appendChild(resultsSection);
      }

      return true;
    }

    function restoreFocus() {
      activeProjectId = null;
      if (
        lastFocusedElement &&
        typeof lastFocusedElement.focus === 'function' &&
        document.contains(lastFocusedElement)
      ) {
        lastFocusedElement.focus();
      }
      lastFocusedElement = null;
    }

    function openModal(projectId, triggerEl) {
      if (!renderProject(projectId)) {
        return;
      }

      activeProjectId = projectId;
      lastFocusedElement = triggerEl || document.activeElement;

      if (typeof modal.showModal === 'function') {
        if (!modal.open) {
          modal.showModal();
        }
      } else {
        modal.setAttribute('open', '');
        if (closeBtn && typeof closeBtn.focus === 'function') {
          closeBtn.focus();
        }
      }
    }

    function closeModal() {
      if (typeof modal.close === 'function' && modal.open) {
        modal.close();
      } else if (modal.hasAttribute('open')) {
        modal.removeAttribute('open');
        restoreFocus();
      }
    }

    document.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-project]');
      if (!trigger) {
        return;
      }
      var projectId = trigger.getAttribute('data-project');
      if (projectId) {
        openModal(projectId, trigger);
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    modal.addEventListener('click', function (event) {
      if (event.target === modal) {
        closeModal();
      }
    });

    modal.addEventListener('close', restoreFocus);

    document.addEventListener('keydown', function (event) {
      if (
        event.key === 'Escape' &&
        isModalOpen() &&
        typeof modal.showModal !== 'function'
      ) {
        closeModal();
      }
    });

    window.addEventListener('portfolio:langchange', function () {
      if (isModalOpen() && activeProjectId) {
        renderProject(activeProjectId);
      }
    });
  }

  function fallbackCopyText(text) {
    return new Promise(function (resolve, reject) {
      var textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      textarea.style.opacity = '0';

      document.body.appendChild(textarea);

      var selection = document.getSelection ? document.getSelection() : null;
      var savedRange =
        selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);

      var copied = false;
      try {
        copied = document.execCommand('copy');
      } catch (err) {
        copied = false;
      }

      document.body.removeChild(textarea);

      if (savedRange && selection) {
        try {
          selection.removeAllRanges();
          selection.addRange(savedRange);
        } catch (err) {
          // Ignora falha ao restaurar seleção
        }
      }

      if (copied) {
        resolve();
      } else {
        reject(new Error('execCommand copy failed'));
      }
    });
  }

  function copyToClipboard(text) {
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopyText(text);
      });
    }
    return fallbackCopyText(text);
  }

  function initClipboardAndPrint() {
    if (state.clipboardBound) {
      return;
    }
    state.clipboardBound = true;

    document.addEventListener('click', function (event) {
      var copyBtn = event.target.closest('[data-copy-email]');
      if (!copyBtn) {
        return;
      }
      var email = copyBtn.getAttribute('data-copy-email') || 'contatolacds@gmail.com';
      copyToClipboard(email).then(
        function () {
          showToast(
            t('toast.emailCopied', 'E-mail copiado: ' + email),
            'success'
          );
        },
        function () {
          showToast(
            t('toast.emailCopyError', 'Não foi possível copiar o e-mail.'),
            'error'
          );
        }
      );
    });

    document.addEventListener('click', function (event) {
      var printTrigger = event.target.closest('[data-print-cv], #print-cv-btn, #hero-print-cv-btn');
      if (printTrigger) {
        window.print();
      }
    });
  }

  function init() {
    var steps = [
      initTheme,
      initNav,
      initReveal,
      initFilters,
      initProjectModals,
      initClipboardAndPrint
    ];
    for (var i = 0; i < steps.length; i++) {
      try {
        steps[i]();
      } catch (err) {
        // Mantém os demais módulos de UI ativos mesmo se um falhar
        if (window.console && typeof window.console.error === 'function') {
          window.console.error('[Portfolio.ui]', err);
        }
      }
    }
  }

  window.Portfolio.showToast = showToast;
  window.Portfolio.ui = {
    init: init,
    initTheme: initTheme,
    initNav: initNav,
    initReveal: initReveal,
    initFilters: initFilters,
    initProjectModals: initProjectModals,
    initClipboardAndPrint: initClipboardAndPrint
  };
})();
