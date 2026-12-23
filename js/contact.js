/**
 * =========================================================================
 * Portfólio Augusto Silva — Módulo de Contato (js/contact.js)
 * =========================================================================
 *
 * COMO CONFIGURAR O ENVIO DIRETO (WEBHOOK):
 * Para enviar mensagens diretamente pelo formulário sem abrir o cliente de
 * e-mail, cole a URL do seu Webhook abaixo em `contactEndpoint`:
 *   - n8n Webhook:  "https://seu-n8n.exemplo.com/webhook/portfolio-contato"
 *   - Web3Forms:    "https://api.web3forms.com/submit"
 *   - Formspree:    "https://formspree.io/f/seu-id"
 *
 * Você também pode definir o endpoint diretamente no HTML via atributo
 * `data-endpoint="https://..."` na tag `<form id="contact-form">`.
 *
 * Enquanto `contactEndpoint` estiver vazio (''), o formulário valida os
 * dados, exibe fallback acessível com link `mailto:` e botão para copiar
 * a mensagem formatada.
 */
(function () {
  'use strict';

  var Portfolio = (window.Portfolio = window.Portfolio || {});

  Portfolio.config = Object.assign(
    {
      // Cole aqui a URL do Webhook do n8n, Web3Forms ou Formspree:
      contactEndpoint: '',
      email: 'contatolacds@gmail.com'
    },
    Portfolio.config || {}
  );

  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var initialized = false;

  /**
   * Traduz uma chave via Portfolio.t, com fallback seguro.
   */
  function t(key, fallback) {
    if (typeof Portfolio.t === 'function') {
      try {
        var translated = Portfolio.t(key);
        if (translated && translated !== key) {
          return String(translated);
        }
      } catch (err) {
        // Ignora erro de tradução e usa fallback
      }
    }
    return fallback || key;
  }

  /**
   * Notifica via toast global se disponível.
   */
  function notify(message, type) {
    if (typeof Portfolio.showToast === 'function') {
      try {
        Portfolio.showToast(message, type);
      } catch (err) {
        // Ignora erro de toast
      }
    }
  }

  /**
   * Copia texto para a área de transferência com fallback para file:// / navegadores antigos.
   */
  function copyToClipboard(text) {
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function' &&
      window.isSecureContext
    ) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return legacyCopy(text);
  }

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      try {
        var textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.top = '-9999px';
        textarea.style.left = '-9999px';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (ok) {
          resolve();
        } else {
          reject(new Error('execCommand copy retornou false'));
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Remove todo o conteúdo de um elemento sem usar innerHTML.
   */
  function clearElement(el) {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  /**
   * Monta texto formatado da mensagem para cópia ou corpo do e-mail.
   */
  function formatMessageText(data) {
    var lines = [
      'Nome: ' + data.name,
      'E-mail: ' + data.email
    ];
    if (data.subject) {
      lines.push('Assunto: ' + data.subject);
    }
    lines.push('', data.message);
    return lines.join('\n');
  }

  /**
   * Monta URL mailto: segura e codificada.
   */
  function buildMailtoUrl(recipient, data) {
    var subjectText = data.subject
      ? '[Portfólio] ' + data.subject
      : '[Portfólio] Contato de ' + data.name;
    var bodyText = formatMessageText(data);
    return (
      'mailto:' +
      encodeURIComponent(recipient).replace(/%40/g, '@') +
      '?subject=' +
      encodeURIComponent(subjectText) +
      '&body=' +
      encodeURIComponent(bodyText)
    );
  }

  /**
   * Marca ou limpa erro visual/ARIA em um campo.
   */
  function setFieldError(field, isInvalid) {
    if (!field) return;
    if (isInvalid) {
      field.setAttribute('aria-invalid', 'true');
      field.classList.add('is-invalid');
    } else {
      field.removeAttribute('aria-invalid');
      field.classList.remove('is-invalid');
    }
  }

  /**
   * Renderiza mensagem de feedback acessível usando apenas DOM APIs seguras.
   */
  function renderFeedback(container, options) {
    if (!container) return;

    clearElement(container);
    container.classList.remove('is-error', 'is-success', 'is-info');

    if (options.type === 'error') {
      container.classList.add('is-error');
      container.setAttribute('role', 'alert');
    } else if (options.type === 'success') {
      container.classList.add('is-success');
      container.setAttribute('role', 'status');
    } else {
      container.setAttribute('role', 'status');
    }
    container.setAttribute('aria-live', 'polite');

    var msgEl = document.createElement('p');
    msgEl.className = 'contact-feedback__text';
    msgEl.textContent = options.message;
    container.appendChild(msgEl);

    if (options.copyText || options.mailtoUrl) {
      var actionsEl = document.createElement('div');
      actionsEl.className = 'contact-feedback__actions';

      if (options.mailtoUrl) {
        var mailLink = document.createElement('a');
        mailLink.className = 'btn btn-sm btn-outline contact-feedback__btn';
        mailLink.setAttribute('href', options.mailtoUrl);
        mailLink.textContent = options.mailtoLabel || t('contact.openMailtoBtn', 'Abrir cliente de e-mail');
        actionsEl.appendChild(mailLink);
      }

      if (options.copyText) {
        var copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'btn btn-sm contact-feedback__btn';
        copyBtn.textContent = t('contact.copyMessageBtn', 'Copiar mensagem');
        copyBtn.addEventListener('click', function () {
          copyToClipboard(options.copyText)
            .then(function () {
              var toastMsg = t('toast.messageCopied', 'Mensagem copiada para a área de transferência!');
              notify(toastMsg, 'success');
              copyBtn.textContent = toastMsg;
              setTimeout(function () {
                copyBtn.textContent = t('contact.copyMessageBtn', 'Copiar mensagem');
              }, 2500);
            })
            .catch(function () {
              notify(t('contact.errCopy', 'Não foi possível copiar automaticamente. Selecione e copie manualmente.'), 'error');
            });
        });
        actionsEl.appendChild(copyBtn);
      }

      container.appendChild(actionsEl);
    }

    container.hidden = false;
  }

  /**
   * Salva e restaura conteúdo do botão de envio sem usar innerHTML.
   */
  function captureButtonContent(btn) {
    var nodes = [];
    for (var i = 0; i < btn.childNodes.length; i += 1) {
      nodes.push(btn.childNodes[i].cloneNode(true));
    }
    return nodes;
  }

  function restoreButtonContent(btn, nodes) {
    clearElement(btn);
    for (var i = 0; i < nodes.length; i += 1) {
      btn.appendChild(nodes[i].cloneNode(true));
    }
  }

  /**
   * Tenta disparar abertura discreta do link mailto: sem quebrar em ambientes restritos.
   */
  function triggerMailtoDiscreetly(mailtoUrl) {
    try {
      var tempLink = document.createElement('a');
      tempLink.setAttribute('href', mailtoUrl);
      tempLink.style.display = 'none';
      tempLink.setAttribute('aria-hidden', 'true');
      tempLink.setAttribute('tabindex', '-1');
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);
    } catch (err) {
      // Silencioso: o link visível dentro do feedback permanece disponível ao usuário.
    }
  }

  function init() {
    if (initialized) return;

    var form = document.getElementById('contact-form');
    if (!form) return;

    initialized = true;

    var nameInput = document.getElementById('contact-name');
    var emailInput = document.getElementById('contact-email');
    var subjectInput = document.getElementById('contact-subject');
    var messageInput = document.getElementById('contact-message');
    var hpInput = document.getElementById('contact-hp');
    var submitBtn = document.getElementById('contact-submit');
    var feedbackEl = document.getElementById('contact-feedback');

    var originalBtnNodes = submitBtn ? captureButtonContent(submitBtn) : [];
    var isSubmitting = false;

    function setLoading(loading) {
      isSubmitting = loading;
      if (!submitBtn) return;
      if (loading) {
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
        submitBtn.classList.add('is-loading');
        submitBtn.textContent = t('contact.sendingBtn', 'Enviando...');
      } else {
        submitBtn.disabled = false;
        submitBtn.removeAttribute('aria-busy');
        submitBtn.classList.remove('is-loading');
        if (originalBtnNodes.length > 0) {
          restoreButtonContent(submitBtn, originalBtnNodes);
        }
      }
    }

    // Limpa estado de erro ao digitar nos campos
    [nameInput, emailInput, subjectInput, messageInput].forEach(function (field) {
      if (!field) return;
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true' || field.classList.contains('is-invalid')) {
          setFieldError(field, false);
        }
        if (
          feedbackEl &&
          feedbackEl.classList.contains('is-error') &&
          !form.querySelector('.is-invalid')
        ) {
          clearElement(feedbackEl);
          feedbackEl.classList.remove('is-error', 'is-success', 'is-info');
          feedbackEl.hidden = true;
        }
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (isSubmitting) return;

      // Proteção anti-spam honeypot: simula sucesso silenciosamente
      if (hpInput && hpInput.value.trim() !== '') {
        renderFeedback(feedbackEl, {
          type: 'success',
          message: t('contact.successWebhook', 'Mensagem enviada com sucesso! Retornarei em breve.')
        });
        form.reset();
        return;
      }

      var name = nameInput ? nameInput.value.trim() : '';
      var email = emailInput ? emailInput.value.trim() : '';
      var subject = subjectInput ? subjectInput.value.trim() : '';
      var message = messageInput ? messageInput.value.trim() : '';

      var firstInvalid = null;
      var errors = [];

      if (name.length < 2) {
        setFieldError(nameInput, true);
        if (!firstInvalid) firstInvalid = nameInput;
        errors.push(t('contact.errName', 'Informe seu nome (mínimo 2 caracteres).'));
      } else {
        setFieldError(nameInput, false);
      }

      if (!EMAIL_REGEX.test(email)) {
        setFieldError(emailInput, true);
        if (!firstInvalid) firstInvalid = emailInput;
        errors.push(t('contact.errEmail', 'Informe um endereço de e-mail válido.'));
      } else {
        setFieldError(emailInput, false);
      }

      if (message.length < 10) {
        setFieldError(messageInput, true);
        if (!firstInvalid) firstInvalid = messageInput;
        errors.push(t('contact.errMessage', 'Escreva uma mensagem com pelo menos 10 caracteres.'));
      } else {
        setFieldError(messageInput, false);
      }

      if (firstInvalid) {
        renderFeedback(feedbackEl, {
          type: 'error',
          message: errors.join(' ')
        });
        if (typeof firstInvalid.focus === 'function') {
          firstInvalid.focus();
        }
        return;
      }

      var payload = {
        name: name,
        email: email,
        subject: subject,
        message: message,
        source: window.location.href,
        timestamp: new Date().toISOString()
      };

      var endpoint = (
        form.getAttribute('data-endpoint') ||
        (Portfolio.config && Portfolio.config.contactEndpoint) ||
        ''
      ).trim();

      var targetEmail =
        (Portfolio.config && Portfolio.config.email) || 'contatolacds@gmail.com';
      var formattedText = formatMessageText(payload);
      var mailtoUrl = buildMailtoUrl(targetEmail, payload);

      setLoading(true);

      // Fluxo 1: Envio direto via Webhook (n8n / Web3Forms / Formspree)
      if (endpoint) {
        fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        })
          .then(function (res) {
            if (!res.ok) {
              throw new Error('HTTP ' + res.status);
            }
            renderFeedback(feedbackEl, {
              type: 'success',
              message: t(
                'contact.successWebhook',
                'Mensagem enviada com sucesso! Obrigado pelo contato, retornarei em breve.'
              )
            });
            form.reset();
            [nameInput, emailInput, subjectInput, messageInput].forEach(function (field) {
              setFieldError(field, false);
            });
          })
          .catch(function (err) {
            console.warn('[Portfolio.contact] Falha ao enviar webhook:', err);
            renderFeedback(feedbackEl, {
              type: 'error',
              message: t(
                'contact.errGeneric',
                'Não foi possível enviar sua mensagem agora. Você pode abrir seu cliente de e-mail ou copiar a mensagem abaixo.'
              ),
              mailtoUrl: mailtoUrl,
              copyText: formattedText
            });
          })
          .then(function () {
            setLoading(false);
          });
        return;
      }

      // Fluxo 2: Fallback mailto: + botão copiar (quando webhook não está configurado)
      renderFeedback(feedbackEl, {
        type: 'success',
        message: t(
          'contact.successMailto',
          'Mensagem pronta para envio! Clique em abrir cliente de e-mail ou copie a mensagem formatada abaixo.'
        ),
        mailtoUrl: mailtoUrl,
        copyText: formattedText
      });

      triggerMailtoDiscreetly(mailtoUrl);
      setLoading(false);
    });
  }

  Portfolio.contact = {
    init: init
  };
})();
