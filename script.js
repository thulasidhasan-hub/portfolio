/* =========================================================
   Step 7: JavaScript and DOM features
   1. Dark and light theme button
   2. Close the mobile menu after tapping a link
   3. Contact form check (empty name, invalid email, short message)
   ========================================================= */

(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- 1. Theme button ---------- */
  var themeBtn = document.getElementById('themeBtn');

  function applyTheme(theme) {
    root.setAttribute('data-bs-theme', theme);
    try { localStorage.setItem('theme', theme); } catch (e) { /* storage can be blocked */ }
    // The label always says what the button will do next
    themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }

  themeBtn.addEventListener('click', function () {
    var current = root.getAttribute('data-bs-theme') === 'light' ? 'light' : 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  // Make the label correct on first load
  applyTheme(root.getAttribute('data-bs-theme') === 'light' ? 'light' : 'dark');

  /* ---------- 2. Menu links: close the mobile menu and scroll to the section ---------- */
  var menu = document.getElementById('navMenu');
  var navHeight = 60; // height of the fixed top bar when the menu is closed
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var id = link.getAttribute('href').slice(1);
      var target = id ? document.getElementById(id) : null;
      if (!target) { return; }

      event.preventDefault();

      // Close the phone menu if it is open
      if (menu.classList.contains('show') && window.bootstrap) {
        window.bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();
      }
      // Remove the grey focus ring left on the menu button
      if (document.activeElement && document.activeElement.blur) { document.activeElement.blur(); }

      // Scroll so the section title sits just below the top bar
      var top = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
      window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });

      try { history.replaceState(null, '', '#' + id); } catch (e) { /* ignore */ }
    });
  });

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) { year.textContent = new Date().getFullYear(); }

  /* ---------- 3. Contact form ---------- */
  var form = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');
  var nameInput = document.getElementById('name');
  var emailInput = document.getElementById('email');
  var messageInput = document.getElementById('message');
  var submitted = false;

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  // Each rule returns true when the field is fine
  var rules = [
    { input: nameInput, ok: function (v) { return v.length >= 2; } },
    { input: emailInput, ok: function (v) { return isValidEmail(v); } },
    { input: messageInput, ok: function (v) { return v.length >= 10; } }
  ];

  function checkField(rule) {
    var good = rule.ok(rule.input.value.trim());
    rule.input.classList.toggle('is-invalid', !good);
    rule.input.classList.toggle('is-valid', good);
    rule.input.setAttribute('aria-invalid', good ? 'false' : 'true');
    return good;
  }

  function showStatus(type, text, link) {
    status.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'alert alert-' + type + ' mb-0';
    // textContent is used so nothing typed by a visitor is treated as HTML
    var p = document.createElement('p');
    p.className = 'mb-0';
    p.textContent = text;
    box.appendChild(p);
    if (link) { box.appendChild(link); }
    status.appendChild(box);
  }

  // After the first try, re-check each field while the visitor fixes it
  rules.forEach(function (rule) {
    rule.input.addEventListener('input', function () {
      if (submitted) { checkField(rule); }
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    submitted = true;

    var allGood = true;
    rules.forEach(function (rule) {
      if (!checkField(rule)) { allGood = false; }
    });

    if (!allGood) {
      showStatus('danger', 'Please fix the highlighted fields and try again.');
      var firstBad = form.querySelector('.is-invalid');
      if (firstBad) { firstBad.focus(); }
      return;
    }

    /* A front-end form cannot send messages by itself (no server).
       So after the check passes, we prepare an email in the visitor's own email app. */
    var name = nameInput.value.trim();
    var subject = 'Portfolio message from ' + name;
    var body = messageInput.value.trim() + '\n\nFrom: ' + name + ' (' + emailInput.value.trim() + ')';

    var mail = document.createElement('a');
    mail.className = 'btn btn-brand mt-3';
    mail.href = 'mailto:thulasidhasanmanickam@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    mail.textContent = 'Open in my email app to send';

    showStatus('success', 'Thanks, ' + name + '! Your message looks good. Tap the button below to send it from your email app.', mail);

    form.reset();
    submitted = false;
    rules.forEach(function (rule) {
      rule.input.classList.remove('is-valid', 'is-invalid');
      rule.input.removeAttribute('aria-invalid');
    });
  });
})();
