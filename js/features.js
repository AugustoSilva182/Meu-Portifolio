/* Portfólio Augusto Silva — Funcionalidades Interativas Avançadas */
(function () {
  'use strict';

  window.Portfolio = window.Portfolio || {};

  var REPOS_CACHE_KEY = 'portfolio-gh-repos-v1';
  var REPOS_CACHE_TTL = 20 * 60 * 1000; // 20 minutos
  var REPOS_API_URL = 'https://api.github.com/users/AugustoSilva182/repos?sort=updated&per_page=12';
  var GITHUB_PROFILE_URL = 'https://github.com/AugustoSilva182';

  var LANG_COLORS = {
    JavaScript: '#f1e05a',
    TypeScript: '#3178c6',
    Python: '#3572a5',
    HTML: '#e34c26',
    CSS: '#563d7c',
    Shell: '#89e051',
    PowerShell: '#012456',
    Dockerfile: '#384d54',
    JSON: '#292929',
    Markdown: '#083fa1',
    Vue: '#41b883',
    Go: '#00add8',
    Java: '#b07219',
    'C#': '#178600'
  };

  function getLang() {
    if (typeof window.Portfolio.getLang === 'function') {
      return window.Portfolio.getLang();
    }
    return 'pt-BR';
  }

  function t(key, fallback) {
    if (typeof window.Portfolio.t === 'function') {
      return window.Portfolio.t(key, fallback);
    }
    return fallback !== undefined ? fallback : key;
  }

  function clearChildren(el) {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  function prefersReducedMotion() {
    return typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function isSafeHttpsUrl(url) {
    return typeof url === 'string' && /^https:\/\//i.test(url);
  }

  function parseCssColorToRgb(colorStr) {
    var fallback = { r: 56, g: 189, b: 248 };
    if (!colorStr) return fallback;
    var s = colorStr.trim();

    if (s.charAt(0) === '#') {
      var hex = s.slice(1);
      if (hex.length === 3) {
        hex = hex.charAt(0) + hex.charAt(0) +
          hex.charAt(1) + hex.charAt(1) +
          hex.charAt(2) + hex.charAt(2);
      }
      if (hex.length === 6) {
        var num = parseInt(hex, 16);
        if (!isNaN(num)) {
          return {
            r: (num >> 16) & 255,
            g: (num >> 8) & 255,
            b: num & 255
          };
        }
      }
    }

    var rgbMatch = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (rgbMatch) {
      return {
        r: parseInt(rgbMatch[1], 10),
        g: parseInt(rgbMatch[2], 10),
        b: parseInt(rgbMatch[3], 10)
      };
    }

    return fallback;
  }

  /* =========================================================
   * 1. Seletor de Idioma (PT-BR / EN)
   * ========================================================= */
  function initLangToggle() {
    var btn = document.getElementById('lang-toggle');
    if (!btn || btn.dataset.bound === '1') return;
    btn.dataset.bound = '1';

    var span = btn.querySelector('span');
    if (span) {
      span.textContent = getLang() === 'en' ? 'EN' : 'PT';
    }

    btn.addEventListener('click', function () {
      var current = getLang();
      var next = current === 'en' ? 'pt-BR' : 'en';
      if (typeof window.Portfolio.applyLanguage === 'function') {
        window.Portfolio.applyLanguage(next);
      }
    });
  }

  /* =========================================================
   * 2. Repositórios Dinâmicos do GitHub (Fetch + Cache)
   * ========================================================= */
  function initGithubRepos() {
    var container = document.getElementById('github-repos-grid') ||
      document.getElementById('repos-grid') ||
      document.getElementById('github-repos') ||
      document.querySelector('[data-repos-grid]');
    if (!container || container.dataset.bound === '1') return;
    container.dataset.bound = '1';

    var statusEl = document.getElementById('github-status');
    var lastRepos = null;
    var lastFailed = false;

    function setStatus(text) {
      if (statusEl) {
        statusEl.textContent = text;
      }
    }

    function readCache() {
      try {
        var raw = window.sessionStorage.getItem(REPOS_CACHE_KEY);
        if (!raw) return null;
        var parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.data) || typeof parsed.ts !== 'number') {
          return null;
        }
        if (Date.now() - parsed.ts > REPOS_CACHE_TTL) {
          window.sessionStorage.removeItem(REPOS_CACHE_KEY);
          return null;
        }
        return parsed.data;
      } catch (_) {
        return null;
      }
    }

    function writeCache(data) {
      try {
        window.sessionStorage.setItem(REPOS_CACHE_KEY, JSON.stringify({
          ts: Date.now(),
          data: data
        }));
      } catch (_) {
        // Ignora erro de escrita no sessionStorage
      }
    }

    function formatRepoDate(isoStr, lang) {
      if (!isoStr) return '';
      var d = new Date(isoStr);
      if (isNaN(d.getTime())) return '';
      try {
        return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'pt-BR', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        }).format(d);
      } catch (_) {
        return d.toISOString().slice(0, 10);
      }
    }

    function renderFallback() {
      lastFailed = true;
      setStatus(t(
        'repos.fallbackDesc',
        'Não foi possível carregar a lista automática agora. Acesse diretamente o perfil para conferir códigos, scripts e projetos.'
      ));
      clearChildren(container);

      var card = document.createElement('div');
      card.className = 'card repo-fallback';

      var title = document.createElement('h3');
      title.textContent = t('repos.fallbackTitle', 'Explore meus repositórios no GitHub');

      var desc = document.createElement('p');
      desc.textContent = t(
        'repos.fallbackDesc',
        'Não foi possível carregar a lista automática agora. Acesse diretamente o perfil para conferir códigos, scripts e projetos.'
      );

      var link = document.createElement('a');
      link.className = 'btn btn-primary';
      link.href = GITHUB_PROFILE_URL;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = t('repos.fallbackBtn', 'Abrir perfil no GitHub');

      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(link);
      container.appendChild(card);
    }

    function renderRepos(repos) {
      if (!Array.isArray(repos) || repos.length === 0) {
        renderFallback();
        return;
      }

      lastFailed = false;
      lastRepos = repos;
      setStatus(
        getLang() === 'en'
          ? repos.length + ' repositories loaded from GitHub.'
          : repos.length + ' repositórios carregados do GitHub.'
      );
      clearChildren(container);

      var lang = getLang();
      var updatedLabel = t('repos.updated', 'Atualizado em');
      var noDescLabel = t('repos.noDesc', 'Repositório sem descrição informada.');
      var viewRepoLabel = t('repos.viewRepo', 'Ver repositório');

      for (var i = 0; i < repos.length; i++) {
        var repo = repos[i];
        if (!repo || typeof repo !== 'object') continue;

        var card = document.createElement('article');
        card.className = 'card repo-card';

        var header = document.createElement('div');
        header.className = 'repo-header';

        var nameEl = document.createElement('h3');
        nameEl.className = 'repo-name';
        nameEl.textContent = typeof repo.name === 'string' ? repo.name : 'repository';
        header.appendChild(nameEl);

        var starsCount = typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0;
        var starsEl = document.createElement('span');
        starsEl.className = 'repo-stars';
        starsEl.setAttribute('aria-label', starsCount + ' stars');
        starsEl.textContent = '★ ' + starsCount;
        header.appendChild(starsEl);

        var descEl = document.createElement('p');
        descEl.className = 'repo-desc';
        descEl.textContent = (typeof repo.description === 'string' && repo.description.trim())
          ? repo.description.trim()
          : noDescLabel;

        var metaEl = document.createElement('div');
        metaEl.className = 'repo-meta';

        if (typeof repo.language === 'string' && repo.language.trim()) {
          var repoLang = repo.language.trim();
          var langWrap = document.createElement('span');
          langWrap.className = 'repo-lang';

          var dot = document.createElement('span');
          dot.className = 'repo-lang-dot';
          dot.setAttribute('aria-hidden', 'true');
          dot.style.backgroundColor = LANG_COLORS[repoLang] || 'var(--accent)';

          var langText = document.createElement('span');
          langText.textContent = repoLang;

          langWrap.appendChild(dot);
          langWrap.appendChild(langText);
          metaEl.appendChild(langWrap);
        }

        var dateStr = formatRepoDate(repo.updated_at || repo.pushed_at, lang);
        if (dateStr) {
          var dateEl = document.createElement('span');
          dateEl.className = 'repo-updated';
          dateEl.textContent = updatedLabel + ' ' + dateStr;
          metaEl.appendChild(dateEl);
        }

        var linkEl = document.createElement('a');
        linkEl.className = 'btn repo-link';
        linkEl.href = isSafeHttpsUrl(repo.html_url) ? repo.html_url : GITHUB_PROFILE_URL;
        linkEl.target = '_blank';
        linkEl.rel = 'noopener noreferrer';
        linkEl.textContent = viewRepoLabel;

        card.appendChild(header);
        card.appendChild(descEl);
        card.appendChild(metaEl);
        card.appendChild(linkEl);
        container.appendChild(card);
      }
    }

    function normalizeReposPayload(data) {
      if (!Array.isArray(data) || data.length === 0) return [];
      var nonForks = data.filter(function (item) {
        return item && !item.fork;
      });
      var selected = nonForks.length > 0 ? nonForks : data;
      return selected.slice(0, 6).map(function (item) {
        return {
          name: item.name,
          description: item.description,
          language: item.language,
          stargazers_count: item.stargazers_count,
          updated_at: item.updated_at,
          pushed_at: item.pushed_at,
          html_url: item.html_url
        };
      });
    }

    window.addEventListener('portfolio:langchange', function () {
      if (lastRepos) {
        renderRepos(lastRepos);
      } else if (lastFailed) {
        renderFallback();
      }
    });

    var cached = readCache();
    if (cached && cached.length > 0) {
      renderRepos(cached);
      return;
    }

    setStatus(t('repos.loading', 'Carregando repositórios do GitHub...'));

    var controller = typeof window.AbortController === 'function'
      ? new window.AbortController()
      : null;
    var timeoutId = controller
      ? window.setTimeout(function () { controller.abort(); }, 8000)
      : null;

    var fetchOpts = {
      headers: { Accept: 'application/vnd.github+json' }
    };
    if (controller) {
      fetchOpts.signal = controller.signal;
    }

    if (typeof window.fetch !== 'function') {
      renderFallback();
      return;
    }

    window.fetch(REPOS_API_URL, fetchOpts)
      .then(function (res) {
        if (!res.ok) {
          throw new Error('HTTP ' + res.status);
        }
        return res.json();
      })
      .then(function (payload) {
        if (timeoutId) window.clearTimeout(timeoutId);
        var repos = normalizeReposPayload(payload);
        if (repos.length === 0) {
          renderFallback();
          return;
        }
        writeCache(repos);
        renderRepos(repos);
      })
      .catch(function () {
        if (timeoutId) window.clearTimeout(timeoutId);
        renderFallback();
      });
  }

  /* =========================================================
   * 3. Canvas 2D de Nós/Rede no Header
   * ========================================================= */
  function initNetworkCanvas() {
    var canvas = document.getElementById('network-canvas');
    if (!canvas || canvas.dataset.bound === '1') return;
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;

    var header = document.getElementById('topo') || canvas.closest('header');
    if (!header) return;
    canvas.dataset.bound = '1';

    var width = 0;
    var height = 0;
    var dpr = 1;
    var nodes = [];
    var rafId = null;
    var isVisible = true;
    var resizeTimer = null;
    var reduced = prefersReducedMotion();
    var accent = readAccentColor();

    function readAccentColor() {
      var raw = window.getComputedStyle(document.documentElement)
        .getPropertyValue('--accent');
      return parseCssColorToRgb(raw);
    }

    function computeNodeCount(w, h) {
      if (w < 640) return 24;
      var scaled = Math.round((w * h) / 14000);
      return Math.max(36, Math.min(55, scaled));
    }

    function createNodes() {
      var count = computeNodeCount(width, height);
      nodes = [];
      for (var i = 0; i < count; i++) {
        var angle = Math.random() * Math.PI * 2;
        var speed = 0.18 + Math.random() * 0.28;
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.4 + Math.random() * 1.4
        });
      }
    }

    function resize() {
      var rect = header.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
      drawFrame(false);
    }

    function drawFrame(advance) {
      ctx.clearRect(0, 0, width, height);

      var maxDist = width < 640 ? 95 : 130;
      var maxDistSq = maxDist * maxDist;
      var lineAlphaBase = reduced ? 0.08 : 0.16;
      var dotAlpha = reduced ? 0.2 : 0.42;

      if (advance) {
        for (var i = 0; i < nodes.length; i++) {
          var n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > width) {
            n.vx *= -1;
            n.x = Math.max(0, Math.min(width, n.x));
          }
          if (n.y < 0 || n.y > height) {
            n.vy *= -1;
            n.y = Math.max(0, Math.min(height, n.y));
          }
        }
      }

      ctx.lineWidth = 1;
      for (var a = 0; a < nodes.length; a++) {
        var na = nodes[a];
        for (var b = a + 1; b < nodes.length; b++) {
          var nb = nodes[b];
          var dx = na.x - nb.x;
          var dy = na.y - nb.y;
          var distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            var ratio = 1 - Math.sqrt(distSq) / maxDist;
            ctx.strokeStyle = 'rgba(' + accent.r + ',' + accent.g + ',' + accent.b + ',' + (ratio * lineAlphaBase).toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(na.x, na.y);
            ctx.lineTo(nb.x, nb.y);
            ctx.stroke();
          }
        }
      }

      ctx.fillStyle = 'rgba(' + accent.r + ',' + accent.g + ',' + accent.b + ',' + dotAlpha + ')';
      for (var k = 0; k < nodes.length; k++) {
        var node = nodes[k];
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function stop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function tick() {
      if (reduced || !isVisible || document.hidden) {
        stop();
        return;
      }
      drawFrame(true);
      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (reduced || !isVisible || document.hidden || rafId !== null) return;
      rafId = window.requestAnimationFrame(tick);
    }

    resize();
    if (!reduced) {
      start();
    }

    if (typeof window.IntersectionObserver === 'function') {
      var observer = new window.IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          isVisible = entries[i].isIntersecting;
          if (isVisible) {
            start();
          } else {
            stop();
          }
        }
      }, { threshold: 0.01 });
      observer.observe(header);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    });

    window.addEventListener('portfolio:themechange', function () {
      accent = readAccentColor();
      drawFrame(false);
    });

    window.addEventListener('resize', function () {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 180);
    });

    if (typeof window.matchMedia === 'function') {
      var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      var onMotionChange = function (e) {
        reduced = e.matches;
        if (reduced) {
          stop();
          drawFrame(false);
        } else {
          start();
        }
      };
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', onMotionChange);
      } else if (typeof mq.addListener === 'function') {
        mq.addListener(onMotionChange);
      }
    }
  }

  /* =========================================================
   * 4. Efeito de Digitação no Subtítulo
   * ========================================================= */
  function initTypingEffect() {
    var target = document.getElementById('typing-text');
    if (!target || target.dataset.bound === '1') return;
    target.dataset.bound = '1';

    var timerId = null;
    var phraseIdx = 0;
    var charIdx = 0;
    var isDeleting = false;

    function getPhrases() {
      var lang = getLang();
      var dict = window.Portfolio.i18n && window.Portfolio.i18n[lang];
      if (dict && Array.isArray(dict.typingPhrases) && dict.typingPhrases.length > 0) {
        return dict.typingPhrases;
      }
      return [
        'Comunicações Unificadas (VoIP & 3CX)',
        'Infraestrutura de Redes & Segurança',
        'Cloud, Linux & Monitoramento',
        'Automação Inteligente com IA & n8n'
      ];
    }

    function clearTimer() {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    }

    function step() {
      var phrases = getPhrases();
      if (prefersReducedMotion()) {
        target.textContent = phrases[0];
        return;
      }

      var currentPhrase = phrases[phraseIdx % phrases.length];
      var delay = 58;

      if (!isDeleting) {
        charIdx++;
        target.textContent = currentPhrase.slice(0, charIdx);
        if (charIdx >= currentPhrase.length) {
          isDeleting = true;
          delay = 1900;
        }
      } else {
        charIdx--;
        target.textContent = currentPhrase.slice(0, Math.max(0, charIdx));
        delay = 32;
        if (charIdx <= 0) {
          isDeleting = false;
          phraseIdx = (phraseIdx + 1) % phrases.length;
          delay = 380;
        }
      }

      timerId = window.setTimeout(step, delay);
    }

    function restart() {
      clearTimer();
      phraseIdx = 0;
      charIdx = 0;
      isDeleting = false;

      var phrases = getPhrases();
      if (prefersReducedMotion()) {
        target.textContent = phrases[0];
        return;
      }

      target.textContent = '';
      timerId = window.setTimeout(step, 260);
    }

    restart();

    window.addEventListener('portfolio:langchange', restart);

    if (typeof window.matchMedia === 'function') {
      var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', restart);
      } else if (typeof mq.addListener === 'function') {
        mq.addListener(restart);
      }
    }
  }

  /* =========================================================
   * 5. Terminal Interativo (CLI Modal)
   * ========================================================= */
  function initTerminal() {
    var modal = document.getElementById('terminal-modal');
    var input = document.getElementById('terminal-input');
    var output = document.getElementById('terminal-output') ||
      document.getElementById('terminal-body') ||
      (modal && modal.querySelector('.terminal-output'));
    if (!modal || !input || !output || modal.dataset.bound === '1') return;
    modal.dataset.bound = '1';

    var openBtn = document.getElementById('terminal-open-btn');
    var closeBtn = document.getElementById('terminal-close');
    var form = document.getElementById('terminal-form') || input.closest('form');
    var chips = modal.querySelectorAll('.terminal-chip[data-cmd]');

    var hasOpened = false;
    var lastFocused = null;
    var history = [];
    var historyIndex = -1;
    var draftCommand = '';

    var autocompleteList = [
      'help',
      'whoami',
      'skills',
      'certificacoes',
      'certs',
      'projetos',
      'projects',
      'contato',
      'contact',
      'theme',
      'lang',
      'clear',
      'exit'
    ];

    function appendLine(text, kind) {
      var line = document.createElement('div');
      line.className = 'terminal-line' + (kind ? ' terminal-line-' + kind : '');
      line.textContent = text;
      output.appendChild(line);
      output.scrollTop = output.scrollHeight;
    }

    function appendLines(lines, kind) {
      for (var i = 0; i < lines.length; i++) {
        appendLine(lines[i], kind);
      }
    }

    function getThemeLabel() {
      return document.documentElement.getAttribute('data-theme') === 'light'
        ? 'light'
        : 'dark';
    }

    function toggleTheme() {
      var themeBtn = document.getElementById('theme-toggle');
      if (themeBtn) {
        themeBtn.click();
        return getThemeLabel();
      }
      var next = getThemeLabel() === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try {
        window.localStorage.setItem('portfolio-theme', next);
      } catch (_) {
        // Ignora erro de localStorage
      }
      window.dispatchEvent(new CustomEvent('portfolio:themechange', { detail: { theme: next } }));
      return next;
    }

    function openTerminal() {
      if (modal.open) {
        input.focus();
        return;
      }
      lastFocused = document.activeElement;
      if (typeof modal.showModal === 'function') {
        modal.showModal();
      } else {
        modal.setAttribute('open', '');
      }
      if (!hasOpened) {
        hasOpened = true;
        appendLine(
          t('terminal.welcome', 'Bem-vindo ao terminal interativo de Augusto Silva. Digite "help" para explorar comandos.'),
          'system'
        );
      }
      input.focus();
    }

    function closeTerminal() {
      if (!modal.open && !modal.hasAttribute('open')) return;
      if (typeof modal.close === 'function') {
        modal.close();
      } else {
        modal.removeAttribute('open');
        restoreFocus();
      }
    }

    function restoreFocus() {
      var target = lastFocused || openBtn;
      if (target && typeof target.focus === 'function') {
        target.focus();
      }
    }

    function runCommand(rawInput) {
      var trimmed = (rawInput || '').trim();
      appendLine('$ ' + trimmed, 'cmd');

      if (!trimmed) return;

      if (history.length === 0 || history[history.length - 1] !== trimmed) {
        history.push(trimmed);
      }
      historyIndex = history.length;
      draftCommand = '';

      var cmd = trimmed.toLowerCase();
      var isEn = getLang() === 'en';

      switch (cmd) {
        case 'help':
          appendLines(isEn ? [
            'Available commands:',
            '  help            - List available commands',
            '  whoami          - Profile summary',
            '  skills          - Core technical stack',
            '  certs           - Certifications & education (alias: certificacoes)',
            '  projects        - Featured projects (alias: projetos)',
            '  contact         - Direct contact channels (alias: contato)',
            '  theme           - Toggle dark / light theme',
            '  lang            - Switch language (PT-BR / EN)',
            '  clear           - Clear terminal output',
            '  exit            - Close terminal'
          ] : [
            'Comandos disponíveis:',
            '  help            - Lista os comandos disponíveis',
            '  whoami          - Resumo profissional',
            '  skills          - Stack técnica principal',
            '  certificacoes   - Certificações e formação (alias: certs)',
            '  projetos        - Projetos de destaque (alias: projects)',
            '  contato         - Canais diretos de contato (alias: contact)',
            '  theme           - Alterna tema escuro / claro',
            '  lang            - Alterna idioma (PT-BR / EN)',
            '  clear           - Limpa a saída do terminal',
            '  exit            - Fecha o terminal'
          ]);
          break;

        case 'whoami':
          appendLines(isEn ? [
            'Luiz Augusto Correia da Silva',
            'Location: Rio de Janeiro, RJ — Brazil',
            'Experience: 15+ years in IT',
            'Focus: Unified Communications (VoIP/3CX), Networks, Security, Cloud & AI Automation'
          ] : [
            'Luiz Augusto Correia da Silva',
            'Localização: Rio de Janeiro, RJ — Brasil',
            'Experiência: 15+ anos em TI',
            'Foco: Comunicações Unificadas (VoIP/3CX), Redes, Segurança, Cloud & Automação com IA'
          ]);
          break;

        case 'skills':
          appendLines(isEn ? [
            '[VoIP & Telecom]      3CX (V18/V20), Call Flow Designer, Debian SBC, Yeastar, Khomp, Intelbras',
            '[Networks & Security] FortiGate, MikroTik, UniFi, OpenVPN, Wazuh SIEM, Zabbix, Wireshark, Nmap',
            '[Systems & Cloud]     Debian 12, Windows Server, Active Directory, Azure, Hyper-V, Docker',
            '[Automation & AI]     Python (Playwright), Node.js/Express, React, Tailwind CSS, n8n, Make, Blip, ManyChat'
          ] : [
            '[VoIP & Telecom]      3CX (V18/V20), Call Flow Designer, Debian SBC, Yeastar, Khomp, Intelbras',
            '[Redes & Segurança]   FortiGate, MikroTik, UniFi, OpenVPN, Wazuh SIEM, Zabbix, Wireshark, Nmap',
            '[Sistemas & Cloud]    Debian 12, Windows Server, Active Directory, Azure, Hyper-V, Docker',
            '[Automação & IA]      Python (Playwright), Node.js/Express, React, Tailwind CSS, n8n, Make, Blip, ManyChat'
          ]);
          break;

        case 'certificacoes':
        case 'certs':
          appendLines(isEn ? [
            '• 3CX Certified Engineer V20 (Basic, Intermediate, Advanced)',
            '• Yeastar Certified Technician (YSCT)',
            '• Yeastar Certified Cloud Associate (YCCA)',
            '• Fortinet NSE 1, NSE 2 & NSE 3',
            '• Microsoft Intune Fundamentals',
            '• Cisco NetAcad — Intro to Cybersecurity & Network Security',
            '• B.S. Systems Analysis & Development (DevOps) — Anhanguera (expected Apr/2027)',
            '• Studying for Cisco CCNA (200-301)'
          ] : [
            '• 3CX Certified Engineer V20 (Basic, Intermediate e Advanced)',
            '• Yeastar Certified Technician (YSCT)',
            '• Yeastar Certified Cloud Associate (YCCA)',
            '• Fortinet NSE 1, NSE 2 e NSE 3',
            '• Microsoft Intune Fundamentals',
            '• Cisco NetAcad — Intro to Cybersecurity & Network Security',
            '• Análise e Desenvolvimento de Sistemas (DevOps) — Anhanguera (prev. Abr/2027)',
            '• Estudos contínuos para Cisco CCNA (200-301)'
          ]);
          break;

        case 'projetos':
        case 'projects':
          appendLines(isEn ? [
            '1. Enterprise Telephony (Club Med & Colégios Salta) — End-to-end 3CX IP deployments',
            '2. Smart Contact & AI (Blip / Make / n8n) — MIA assistant & WhatsApp triage flows',
            '3. 3CX Management Dashboard — Node.js/Express/React with .env credential isolation',
            '4. Security Lab (FortiGate 60D) — Routing, firewall policies, WAN/LAN & monitoring'
          ] : [
            '1. Telefonia Enterprise (Club Med & Colégios Salta) — Implantações 3CX ponta a ponta',
            '2. Contato Inteligente & IA (Blip / Make / n8n) — Assistente MIA e triagem via WhatsApp',
            '3. Dashboard de Gestão 3CX — Node.js/Express/React com isolamento via .env',
            '4. Laboratório de Segurança (FortiGate 60D) — Rotas, firewall, WAN/LAN e monitoramento'
          ]);
          break;

        case 'contato':
        case 'contact':
          appendLines([
            (isEn ? 'Email:    ' : 'E-mail:   ') + 'contatolacds@gmail.com',
            'LinkedIn: https://www.linkedin.com/in/augusto-silva-95628145',
            'GitHub:   https://github.com/AugustoSilva182'
          ]);
          break;

        case 'theme': {
          var nextTheme = toggleTheme();
          appendLine(
            isEn ? 'Theme switched to: ' + nextTheme : 'Tema alterado para: ' + nextTheme,
            'accent'
          );
          break;
        }

        case 'lang': {
          var nextLang = getLang() === 'en' ? 'pt-BR' : 'en';
          if (typeof window.Portfolio.applyLanguage === 'function') {
            window.Portfolio.applyLanguage(nextLang);
          }
          appendLine(
            nextLang === 'en' ? 'Language switched to: en' : 'Idioma alterado para: pt-BR',
            'accent'
          );
          break;
        }

        case 'clear':
          clearChildren(output);
          break;

        case 'exit':
          closeTerminal();
          break;

        default:
          appendLine(
            isEn
              ? 'Command not found: "' + trimmed + '". Type "help" to list available commands.'
              : 'Comando não encontrado: "' + trimmed + '". Digite "help" para listar os comandos disponíveis.',
            'error'
          );
      }
    }

    function handleAutocomplete() {
      var value = input.value;
      var trimmed = value.trim().toLowerCase();
      if (!trimmed) return;

      var matches = autocompleteList.filter(function (cmd) {
        return cmd.indexOf(trimmed) === 0;
      });

      if (matches.length === 1) {
        input.value = matches[0];
      } else if (matches.length > 1) {
        var common = matches[0];
        for (var i = 1; i < matches.length; i++) {
          var next = matches[i];
          var j = 0;
          while (j < common.length && j < next.length && common.charAt(j) === next.charAt(j)) {
            j++;
          }
          common = common.slice(0, j);
        }
        if (common.length > trimmed.length) {
          input.value = common;
        } else {
          appendLine(matches.join('   '), 'muted');
        }
      }
    }

    if (openBtn) {
      openBtn.addEventListener('click', openTerminal);
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closeTerminal);
    }

    modal.addEventListener('close', restoreFocus);

    modal.addEventListener('click', function (e) {
      if (e.target !== modal) return;
      var rect = modal.getBoundingClientRect();
      var clickedOutside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;
      if (clickedOutside) {
        closeTerminal();
      }
    });

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var cmd = input.value;
        input.value = '';
        runCommand(cmd);
      });
    }

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !form) {
        e.preventDefault();
        var cmd = input.value;
        input.value = '';
        runCommand(cmd);
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (history.length === 0) return;
        if (historyIndex === history.length) {
          draftCommand = input.value;
        }
        if (historyIndex > 0) {
          historyIndex--;
          input.value = history[historyIndex];
        }
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (history.length === 0) return;
        if (historyIndex < history.length - 1) {
          historyIndex++;
          input.value = history[historyIndex];
        } else {
          historyIndex = history.length;
          input.value = draftCommand;
        }
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        handleAutocomplete();
      }
    });

    for (var i = 0; i < chips.length; i++) {
      (function (chip) {
        chip.addEventListener('click', function () {
          var cmd = chip.getAttribute('data-cmd') || '';
          input.value = '';
          runCommand(cmd);
          if (cmd.trim().toLowerCase() !== 'exit') {
            input.focus();
          }
        });
      })(chips[i]);
    }

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (modal.open) {
          input.focus();
          if (typeof input.select === 'function') {
            input.select();
          }
        } else {
          openTerminal();
        }
      }
    });
  }

  /* =========================================================
   * Inicialização Global
   * ========================================================= */
  function init() {
    initLangToggle();
    initNetworkCanvas();
    initTypingEffect();
    initGithubRepos();
    initTerminal();
  }

  window.Portfolio.features = {
    init: init,
    initLangToggle: initLangToggle,
    initGithubRepos: initGithubRepos,
    initNetworkCanvas: initNetworkCanvas,
    initTypingEffect: initTypingEffect,
    initTerminal: initTerminal
  };
})();
