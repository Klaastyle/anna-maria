/* Interactividad, menú móvil, formulario directo AJAX, comparador A/B/C y aviso técnico — Anna Maria Massó */
(function () {
  var isCa = (document.documentElement.getAttribute('lang') || 'es').toLowerCase().indexOf('ca') === 0;
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('menu-principal');

  /* Sombra sutil de cabecera al hacer scroll */
  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 16);
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* Menú móvil accesible */
  if (toggle && nav) {
    function closeMenu() {
      toggle.setAttribute('aria-expanded', 'false');
      nav.classList.remove('is-open');
    }

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      nav.classList.toggle('is-open', !expanded);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });

    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });
  }

  /* El efecto Parallax real de ventana fija se gestiona por CSS puro (clip-path: inset(0) + position: fixed) */

  /* Formulario integrado con envío directo en 1 clic a Gmail vía FormSubmit AJAX (sin abrir gestor de correo) */
  var ENDPOINT = 'https://formsubmit.co/ajax/albertponslajusticia@gmail.com';
  var forms = document.querySelectorAll('[data-luz-contact-form]');

  for (var f = 0; f < forms.length; f++) {
    forms[f].addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.currentTarget;
      var honey = form.querySelector('[name="_honey"]');
      if (honey && honey.value) return;

      var submitBtn = form.querySelector('button[type="submit"]');
      var btnLabel = submitBtn ? submitBtn.querySelector('span') : null;
      var originalLabel = btnLabel ? btnLabel.textContent : (isCa ? 'Enviar' : 'Enviar');

      var statusBox = form.querySelector('[data-form-status]');
      if (!statusBox) {
        statusBox = document.createElement('div');
        statusBox.className = 'form-status-box';
        statusBox.setAttribute('data-form-status', '');
        statusBox.setAttribute('role', 'status');
        statusBox.setAttribute('aria-live', 'polite');
        form.appendChild(statusBox);
      }

      var nombre = ((form.querySelector('[name="nombre"]') || {}).value || '').trim();
      var email = ((form.querySelector('[name="email"]') || {}).value || '').trim();
      var linea = ((form.querySelector('[name="linea"]') || {}).value || 'Consulta general').trim();
      var mensaje = ((form.querySelector('[name="mensaje"]') || {}).value || '').trim();

      if (submitBtn) submitBtn.disabled = true;
      if (btnLabel) btnLabel.textContent = isCa ? 'Enviant...' : 'Enviando...';
      statusBox.hidden = true;

      var payload = {
        Nombre: nombre,
        Email: email,
        _replyto: email,
        Ambito: linea,
        Mensaje: mensaje,
        Idioma: isCa ? 'Català' : 'Español',
        _subject: '[Web Anna Maria Massó] ' + linea + ' — ' + nombre,
        _template: 'table',
        _captcha: 'false'
      };

      fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; });
        })
        .then(function (data) {
          var ok = data && (data.success === true || data.success === 'true');
          var msg = (data && data.message) ? String(data.message) : '';

          if (ok) {
            form.reset();
            statusBox.className = 'form-status-box form-status-box--ok';
            statusBox.innerHTML = isCa
              ? '<strong>✓ Missatge enviat correctament!</strong> Gràcies per escriure, et respondré al més aviat possible.'
              : '<strong>✓ ¡Mensaje enviado correctamente!</strong> Gracias por escribir, te responderé lo antes posible.';
            statusBox.hidden = false;
          } else if (msg.toLowerCase().indexOf('activat') !== -1 || msg.toLowerCase().indexOf('confirm') !== -1) {
            statusBox.className = 'form-status-box form-status-box--info';
            statusBox.innerHTML = isCa
              ? '<strong>Últim pas d\'activació única:</strong> S\'ha enviat un correu d\'activació a <strong>albertponslajusticia@gmail.com</strong>. Un cop premis <em>«Activate Form»</em> al teu Gmail, tots els missatges hi arribaran directament.'
              : '<strong>Último paso de activación única:</strong> Se ha enviado un correo de activación a <strong>albertponslajusticia@gmail.com</strong>. En cuanto pulses <em>«Activate Form»</em> en tu Gmail, todos los mensajes llegarán directamente.';
            statusBox.hidden = false;
          } else {
            throw new Error(msg || 'Form error');
          }
        })
        .catch(function () {
          statusBox.className = 'form-status-box form-status-box--err';
          statusBox.innerHTML = isCa
            ? 'No s\'ha pogut enviar en aquest moment. Pots escriure directament per <a href="https://wa.me/34669622841" target="_blank" rel="noopener noreferrer"><strong>WhatsApp (+34 669 622 841)</strong></a> o a <a href="mailto:albertponslajusticia@gmail.com"><strong>albertponslajusticia@gmail.com</strong></a>.'
            : 'No se ha podido enviar en este momento. Puedes escribir directamente por <a href="https://wa.me/34669622841" target="_blank" rel="noopener noreferrer"><strong>WhatsApp (+34 669 622 841)</strong></a> o a <a href="mailto:albertponslajusticia@gmail.com"><strong>albertponslajusticia@gmail.com</strong></a>.';
          statusBox.hidden = false;
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
          if (btnLabel) btnLabel.textContent = originalLabel;
        });
    });
  }

  /* Selector interactivo para comparar las 3 propuestas visuales (A, B, C o las 3 a la vez) */
  var switchers = document.querySelectorAll('[data-pain-switcher]');
  for (var s = 0; s < switchers.length; s++) {
    (function (bar) {
      var container = bar.closest('[data-pain-showcase]');
      if (!container) return;
      var btns = bar.querySelectorAll('[data-show-variant]');
      var blocks = container.querySelectorAll('[data-variant-id]');

      bar.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-show-variant]');
        if (!btn) return;
        var mode = btn.getAttribute('data-show-variant');
        for (var i = 0; i < btns.length; i++) {
          btns[i].classList.toggle('is-active', btns[i] === btn);
        }
        for (var j = 0; j < blocks.length; j++) {
          var id = blocks[j].getAttribute('data-variant-id');
          blocks[j].hidden = (mode !== 'all' && id !== mode);
        }
      });
    })(switchers[s]);
  }

  /* Aviso discreto informativo sobre ausencia de cookies publicitarias */
  try {
    var STORAGE_KEY = 'amm_cookie_notice_ok_v1';
    if (!window.localStorage.getItem(STORAGE_KEY)) {
      var cookiesHref = isCa ? 'politica-cookies.html' : 'politica-cookies.html';
      var banner = document.createElement('aside');
      banner.className = 'cookie-banner';
      banner.setAttribute('aria-label', isCa ? 'Avís de cookies tècniques' : 'Aviso de cookies técnicas');
      banner.innerHTML = isCa
        ? '<span>Aquest web només utilitza emmagatzematge tècnic essencial, sense cookies publicitàries. <a href="' + cookiesHref + '">Política de cookies</a>.</span><button type="button" class="cookie-banner__btn">Entès</button>'
        : '<span>Esta web solo usa almacenamiento técnico esencial, sin cookies publicitarias. <a href="' + cookiesHref + '">Política de cookies</a>.</span><button type="button" class="cookie-banner__btn">Entendido</button>';
      document.body.appendChild(banner);
      banner.querySelector('button').addEventListener('click', function () {
        try { window.localStorage.setItem(STORAGE_KEY, '1'); } catch (err) {}
        banner.hidden = true;
      });
    }
  } catch (err) {}
})();
