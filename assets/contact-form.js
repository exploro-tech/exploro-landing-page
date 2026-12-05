(function () {
  'use strict';
  var form = document.getElementById('sp-form');
  if (!form) return;

  var meta = document.querySelector('meta[name="exploro-api"]');
  var host = location.hostname;
  var LOCAL = host === 'localhost' || host === '127.0.0.1' || host.endsWith('.localhost');
  var API = ((meta && meta.content) || (LOCAL ? 'http://localhost:4000' : 'https://staging.exploro.in')).replace(/\/$/, '');

  var MIN = 10;
  var MAX = 2000;
  // Same rules as the backend schema, so people see the reason before the request is sent.
  var PHONE = /^\+?[0-9][0-9 ()-]{6,18}[0-9]$/;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var $ = function (id) { return document.getElementById(id); };
  var fields = { name: $('sp-name'), email: $('sp-email'), phone: $('sp-phone'), message: $('sp-message') };
  var submit = $('sp-submit');
  var alertBox = $('sp-alert');
  var sent = $('sp-sent');
  var count = $('sp-count');
  var touched = false;

  function value(name) { return fields[name].value.trim(); }

  function validate() {
    var errors = {};
    var name = value('name');
    var email = value('email');
    var phone = value('phone');
    var message = value('message');
    if (!name) errors.name = 'Tell us your name.';
    else if (name.length > 80) errors.name = 'Keep your name under 80 characters.';
    if (email && !EMAIL.test(email)) errors.email = 'Enter a valid email address.';
    if (phone && !PHONE.test(phone)) errors.phone = 'Enter a valid phone number.';
    if (!email && !phone) errors.email = 'Give an email address or a phone number so we can reply.';
    if (message.length < MIN) errors.message = 'Write at least ' + MIN + ' characters.';
    else if (message.length > MAX) errors.message = 'Keep it under ' + MAX + ' characters.';
    return errors;
  }

  function show(errors) {
    Object.keys(fields).forEach(function (key) {
      var input = fields[key];
      var err = $('sp-' + key + '-err');
      if (errors[key]) {
        err.textContent = errors[key];
        err.hidden = false;
        input.setAttribute('aria-invalid', 'true');
      } else {
        err.hidden = true;
        input.removeAttribute('aria-invalid');
      }
    });
  }

  function updateCount() {
    var n = fields.message.value.length;
    count.textContent = n + ' / ' + MAX;
    count.classList.toggle('near', n > MAX - 100);
  }

  function setAlert(text) {
    alertBox.textContent = text || '';
    alertBox.hidden = !text;
  }

  function setSending(isSending) {
    submit.disabled = isSending;
    submit.setAttribute('aria-busy', String(isSending));
    submit.querySelector('span').textContent = isSending ? 'Sending…' : 'Send message';
  }

  function payload() {
    var body = {
      name: value('name'),
      topic: (form.querySelector('input[name="topic"]:checked') || {}).value || 'general',
      message: value('message'),
    };
    if (value('email')) body.email = value('email');
    if (value('phone')) body.phone = value('phone');
    var website = $('sp-website').value.trim();
    if (website) body.website = website;
    return body;
  }

  function failureMessage(status) {
    if (status === 429) return 'You have sent a few messages already. Please try again in an hour, or email us at support@exploro.in.';
    return 'We could not send your message. Check your connection and try again, or email us at support@exploro.in.';
  }

  form.addEventListener('input', function (event) {
    if (event.target === fields.message) updateCount();
    if (touched) show(validate());
    setAlert('');
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    touched = true;
    var errors = validate();
    show(errors);
    var first = Object.keys(fields).filter(function (key) { return errors[key]; })[0];
    if (first) { fields[first].focus(); return; }
    setAlert('');
    setSending(true);
    fetch(API + '/v1/contact-messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload()),
    })
      .then(function (res) {
        if (!res.ok) throw res.status;
        if (typeof window.gtag === 'function') window.gtag('event', 'contact_submit', { topic: payload().topic });
        form.hidden = true;
        sent.hidden = false;
        sent.focus();
      })
      .catch(function (status) { setAlert(failureMessage(typeof status === 'number' ? status : 0)); })
      .then(function () { setSending(false); });
  });

  $('sp-again').addEventListener('click', function () {
    form.reset();
    touched = false;
    show({});
    updateCount();
    sent.hidden = true;
    form.hidden = false;
    fields.name.focus();
  });

  updateCount();
})();
