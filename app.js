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
  function markSent(form) {
    var success = form.parentElement.querySelector('.form-success');
    var submit = form.querySelector('button[type="submit"]');
    if (submit) { submit.disabled = false; submit.textContent = 'Отправить заявку'; }
    form.style.display = 'none';
    if (!success) return;
    success.style.display = 'block';
    if (!success.querySelector('[data-pdf-offer]')) {
      var offer = document.createElement('div');
      offer.className = 'pdf-offer';
      offer.setAttribute('data-pdf-offer', '');
      offer.innerHTML = 'Пока ждёте куратора — заберите бесплатный PDF «50 слов, которые вы, скорее всего, произносите неправильно». <a href="https://t.me/Nativski?utm_source=website&amp;utm_medium=form&amp;utm_campaign=50_slov&amp;utm_content=form_success" target="_blank" rel="noopener noreferrer" data-track="pdf_telegram_click">Открыть PDF в Telegram</a>.';
      success.appendChild(offer);
    }
    var heading = success.querySelector('h3');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus(); }
  }
  document.querySelectorAll('[data-lead-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      if (!window.fetch) return;
      e.preventDefault();
      var honeypot = form.querySelector('input[name="_honey"]');
      if (honeypot && honeypot.value) return;
      var consent = form.querySelector('input[name="consent"]');
      if (consent && !consent.checked) {
        showFormError(form, 'Поставьте галочку согласия на обработку данных.');
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      var original = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Отправляем'; }
      var status = form.querySelector('.form-status');
      if (status) { status.textContent = ''; status.className = 'form-status'; }
      var data = {};
      new FormData(form).forEach(function (value, key) { data[key] = value; });
      fetch(CFG.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json().catch(function () { return { ok: true }; });
      }).then(function () {
        trackGoal('lead_submit', { goal: data.goal || 'Пробный урок' });
        markSent(form);
        form.reset();
      }).catch(function () {
        if (btn) { btn.disabled = false; btn.innerHTML = original; }
        var tg = CFG.telegram || 'https://t.me/nativski_reception';
        var mail = CFG.email || 'nativskiacademy@gmail.com';
        showFormError(form, 'Не получилось отправить. Напишите в <a href="' + tg + '">Telegram</a> или на <a href="mailto:' + mail + '">почту</a>.');
      });
    });
  });

  /* No-JS Worker redirect */
  if (location.search.indexOf('sent=1') !== -1) {
    var pageForm = document.querySelector('form[action*="workers.dev"]');
    if (pageForm) markSent(pageForm);
  }

  /* Track outbound contact clicks */
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href]');
    if (!link) return;
    var href = link.getAttribute('href') || '';
    var trackName = link.getAttribute('data-track');
    if (trackName) trackGoal(trackName, { page: location.pathname, href: href });
    if (href.indexOf('t.me/') !== -1) trackGoal('telegram_click', { page: location.pathname });
    else if (href.indexOf('mailto:') === 0) trackGoal('email_click', { page: location.pathname });
  });
})();
