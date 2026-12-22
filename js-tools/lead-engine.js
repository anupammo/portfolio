/*
 * Lead engine: the one place to configure lead capture for the whole site.
 *
 * web3formsKey  Free key from https://web3forms.com. It is emailed to you, and it is meant to be public.
 *               While empty, forms hand the enquiry to WhatsApp instead of emailing it.
 * calLink       Your Cal.com link, e.g. "username/15min". While empty, "pick a time" buttons stay hidden.
 */
(function () {
  var CONFIG = {
    web3formsKey: '08b01a8a-c1e6-4b9f-ab5b-ad728e53c8c9',
    calLink: ''
  };

  var STORE = 'lead_source';
  var TAGS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'gclid', 'fbclid'];

  // Remember how this visit started, so the enquiry shows which page or campaign earned it.
  function readSource() {
    try {
      var saved = sessionStorage.getItem(STORE);
      if (saved) return JSON.parse(saved);
    } catch (e) { /* storage blocked: fall through and use this page */ }

    var source = { landing_page: location.pathname, referrer: document.referrer || 'direct' };
    var params = new URLSearchParams(location.search);
    TAGS.forEach(function (tag) {
      if (params.get(tag)) source[tag] = params.get(tag).slice(0, 200);
    });
    try { sessionStorage.setItem(STORE, JSON.stringify(source)); } catch (e) { /* not essential */ }
    return source;
  }

  var source = readSource();

  function setHidden(form, name, value) {
    var field = form.querySelector('input[name="' + name + '"]');
    if (!field) {
      field = document.createElement('input');
      field.type = 'hidden';
      field.name = name;
      form.appendChild(field);
    }
    field.value = value;
  }

  function init() {
    document.querySelectorAll('form[action*="web3forms.com"]').forEach(function (form) {
      if (CONFIG.web3formsKey) setHidden(form, 'access_key', CONFIG.web3formsKey);
      setHidden(form, 'sent_from', location.pathname);
      Object.keys(source).forEach(function (key) { setHidden(form, key, source[key]); });
    });

    if (CONFIG.calLink) {
      document.querySelectorAll('[data-cal-slot]').forEach(function (slot) {
        slot.hidden = false;
        slot.querySelectorAll('a').forEach(function (a) { a.href = 'https://cal.com/' + CONFIG.calLink; });
      });
    }
  }

  window.LeadEngine = { emailReady: !!CONFIG.web3formsKey, source: source };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
