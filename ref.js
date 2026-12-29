/* Saves ?ref= codes and adds them to texts sent to (832) 895-1693. */
var PlungeTXRef = (function () {
  function sanitizeRef(value) {
    if (!value) return '';
    return String(value).trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32);
  }

  function messageBody(extra, code) {
    var lines = [];
    if (extra) lines.push(String(extra));
    if (code) lines.push('Referral code: ' + code);
    return lines.join('\n');
  }

  function buildSms(phone, body, userAgent) {
    if (!body) return 'sms:' + phone;
    var encoded = encodeURIComponent(body);
    var ua = userAgent || '';
    var apple = /iPhone|iPad|iPod|Macintosh/i.test(ua) && !/Android/i.test(ua);
    return apple ? 'sms:' + phone + '&body=' + encoded : 'sms:' + phone + '?body=' + encoded;
  }

  return { sanitizeRef: sanitizeRef, messageBody: messageBody, buildSms: buildSms };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = PlungeTXRef;

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  (function () {
    var STORAGE_KEY = 'plungetxRef';
    var SMS_PHONE = '8328951693';

    function readCode() {
      try { return PlungeTXRef.sanitizeRef(localStorage.getItem(STORAGE_KEY)); }
      catch (e) { return ''; }
    }

    function capture() {
      var incoming = '';
      try {
        incoming = PlungeTXRef.sanitizeRef(new URLSearchParams(window.location.search).get('ref'));
      } catch (e) {
        return;
      }
      if (!incoming) return;
      try { localStorage.setItem(STORAGE_KEY, incoming); }
      catch (e) {}
    }

    function apply() {
      var code = readCode();
      var links = document.querySelectorAll('a[href^="sms:"], a[data-sms-body]');
      for (var i = 0; i < links.length; i++) {
        var extra = links[i].getAttribute('data-sms-body') || '';
        links[i].setAttribute('href', PlungeTXRef.buildSms(SMS_PHONE, PlungeTXRef.messageBody(extra, code), navigator.userAgent));
      }
      var field = document.getElementById('ref-code');
      if (field) field.value = code;
      var status = document.getElementById('ref-status');
      if (!status) return;
      if (!code) {
        status.hidden = true;
        status.textContent = '';
        return;
      }
      status.hidden = false;
      status.textContent = 'Referral code ' + code + ' is saved. It will be included if you text (832) 895-1693 or send the form.';
    }

    function boot() {
      capture();
      apply();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
    window.addEventListener('pageshow', boot);
  })();
}
