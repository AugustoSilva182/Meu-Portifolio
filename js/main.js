/**
 * =========================================================================
 * Portfólio Augusto Silva — Bootstrap Principal (js/main.js)
 * =========================================================================
 * Inicializa cada módulo de forma isolada com try/catch para que uma falha
 * pontual não impeça o carregamento dos demais recursos da página.
 */
(function () {
  'use strict';

  function runSafe(label, fn) {
    try {
      fn();
    } catch (err) {
      console.warn('[Portfolio] Falha ao inicializar ' + label + ':', err);
    }
  }

  function bootstrap() {
    var Portfolio = (window.Portfolio = window.Portfolio || {});

    if (
      typeof Portfolio.applyLanguage === 'function' &&
      typeof Portfolio.getLang === 'function'
    ) {
      runSafe('i18n', function () {
        Portfolio.applyLanguage(Portfolio.getLang());
      });
    }

    if (Portfolio.ui && typeof Portfolio.ui.init === 'function') {
      runSafe('ui', function () {
        Portfolio.ui.init();
      });
    }

    if (Portfolio.features && typeof Portfolio.features.init === 'function') {
      runSafe('features', function () {
        Portfolio.features.init();
      });
    }

    if (Portfolio.contact && typeof Portfolio.contact.init === 'function') {
      runSafe('contact', function () {
        Portfolio.contact.init();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
