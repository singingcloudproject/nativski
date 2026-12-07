(function () {
  'use strict';
  var CFG = window.NATIVSKI_CONFIG || {};
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile menu */
  var menuBtn = document.querySelector('[data-menu]');
  var mobileNav = document.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    var setMenu = function (open) {
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      mobileNav.classList.toggle('open', open);
    };
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  /* Analytics (consent first) */
  var loaded = false;
  function loadAnalytics() {
    if (loaded) return;
    loaded = true;
    if (CFG.metricaId) {
      (function (m, e, t, r, i, k, a) {
        m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
        m[i].l = 1 * new Date();
        k = e.createElement(t); a = e.getElementsByTagName(t)[0];
        k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
      })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
      window.ym(Number(CFG.metricaId), 'init', {
        clickmap: true,
        trackLinks: true,
        accurateTrackBounce: true,
        webvisor: true
      });
    }
    if (CFG.ga4Id) {
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CFG.ga4Id);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', CFG.ga4Id, { anonymize_ip: true });
    }
  }
  window.trackGoal = function (name, params) {
    if (CFG.metricaId && typeof window.ym === 'function') {
      window.ym(Number(CFG.metricaId), 'reachGoal', name, params || {});
    }
    if (CFG.ga4Id && typeof window.gtag === 'function') {
      window.gtag('event', name, params || {});
    }
  };

  var banner = document.getElementById('consent-banner');
  var consentKey = CFG.consentKey || 'nativski_consent_v1';
  var stored = null;
  try { stored = localStorage.getItem(consentKey); } catch (e) { stored = null; }
  if (stored === 'yes') loadAnalytics();
  if (banner && (CFG.metricaId || CFG.ga4Id) && !stored) {
    window.setTimeout(function () { banner.classList.add('show'); }, 1200);
    banner.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-consent]');
      if (!btn) return;
      var value = btn.getAttribute('data-consent');
      try { localStorage.setItem(consentKey, value); } catch (err) {}
      banner.classList.remove('show');
      if (value === 'yes') loadAnalytics();
    });
  }

  /* Lead dialog */
  var dialog = document.getElementById('lead-dialog');
  var lastTrigger = null;
  function openDialog(goal, trigger) {
    if (!dialog) return;
    lastTrigger = trigger || null;
    var goalInput = dialog.querySelector('[data-goal-input]');
    if (goalInput && goal) goalInput.value = goal;
    var form = dialog.querySelector('[data-lead-form]');
    var success = dialog.querySelector('.form-success');
    if (form) form.style.display = '';
    if (success) success.style.display = 'none';
    var status = dialog.querySelector('.form-status');
    if (status) { status.textContent = ''; status.className = 'form-status'; }
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    trackGoal('lead_open', { goal: goal || 'Пробный урок' });
    var first = dialog.querySelector('input[name="name"]');
    if (first) window.setTimeout(function () { first.focus(); }, 80);
  }
  function closeDialog() {
    if (!dialog) return;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    if (lastTrigger) { try { lastTrigger.focus(); } catch (e) {} }
  }
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('[data-lead]');
    if (trigger) {
      e.preventDefault();
      openDialog(trigger.getAttribute('data-goal') || 'Пробный урок', trigger);
      return;
    }
    if (e.target.closest('[data-close-dialog]')) { closeDialog(); return; }
    if (dialog && e.target === dialog) closeDialog();
  });
  if (dialog) {
    dialog.addEventListener('cancel', function () {
      if (lastTrigger) { try { lastTrigger.focus(); } catch (e) {} }
    });
  }

  /* Forms */
  function showFormError(form, message) {
    var status = form.querySelector('.form-status');
    if (status) {
      status.innerHTML = message;
      status.className = 'form-status error';
    }
  }
  function copyText(text, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () { legacyCopy(text, done); });
    } else {
      legacyCopy(text, done);
    }
  }
  function legacyCopy(text, done) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch (err) {}
    document.body.removeChild(area);
    if (done) done();
  }
  function markSent(form, message, tgUrl, mailUrl) {
    var success = form.parentElement.querySelector('.form-success');
    form.style.display = 'none';
    if (!success) return;
    success.style.display = 'block';
    var preview = success.querySelector('[data-lead-preview]');
    if (preview) preview.textContent = message || '';
    var tg = success.querySelector('[data-telegram-send]');
    if (tg && tgUrl) tg.href = tgUrl;
    var mail = success.querySelector('[data-mailto]');
    if (mail && mailUrl) mail.href = mailUrl;
    var heading = success.querySelector('h3');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus(); }
  }
  document.addEventListener('click', function (e) {
    var copy = e.target.closest('[data-copy-lead]');
    if (!copy) return;
    var panel = copy.closest('.form-success');
    var preview = panel && panel.querySelector('[data-lead-preview]');
    var text = preview ? preview.textContent : '';
    if (!text) return;
    var original = copy.textContent;
    copyText(text, function () {
      copy.textContent = 'Скопировано';
      window.setTimeout(function () { copy.textContent = original; }, 2000);
    });
  });
  document.querySelectorAll('[data-lead-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var honeypot = form.querySelector('input[name="_honey"]');
      if (honeypot && honeypot.value) return;
      var consent = form.querySelector('input[name="consent"]');
      if (consent && !consent.checked) {
        showFormError(form, 'Поставьте галочку согласия на обработку данных.');
        return;
      }
      var data = {};
      new FormData(form).forEach(function (value, key) { data[key] = value; });
      var name = String(data.name || '').trim();
      var contact = String(data.contact || '').trim();
      var goal = String(data.goal || 'Пробный урок').trim();
      var channels = { telegram: 'Telegram', whatsapp: 'WhatsApp', email: 'Электронная почта' };
      var channel = channels[data.channel] || 'Telegram';
      var message = [
        'Заявка с nativski.pro',
        '',
        'Имя: ' + name,
        'Куда написать: ' + channel,
        'Контакт: ' + contact,
        'Цель: ' + goal,
        '',
        'Согласие на обработку данных: да',
        'Время: ' + new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' }) + ' МСК'
      ].join('\n');
      var tgUrl = (CFG.telegram || 'https://t.me/nativski_reception') + '?text=' + encodeURIComponent(message);
      var mailUrl = 'mailto:' + (CFG.email || 'nativskiacademy@gmail.com') +
        '?subject=' + encodeURIComponent('Заявка с nativski.pro: ' + name) +
        '&body=' + encodeURIComponent(message);
      markSent(form, message, tgUrl, mailUrl);
      copyText(message, function () {});
      trackGoal('lead_handoff', { goal: goal });
      try { window.open(tgUrl, '_blank', 'noopener'); } catch (err) {}
      form.reset();
    });
  });

  /* Track outbound contact clicks */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href]');
    if (!link) return;
    var href = link.getAttribute('href') || '';
    if (href.indexOf('t.me/') !== -1) trackGoal('telegram_click', { page: location.pathname });
    else if (href.indexOf('mailto:') === 0) trackGoal('email_click', { page: location.pathname });
  });
})();
