/* 신청 저장 주소(사장님 로그인 뒤 채움) — 비어 있으면 저장 안 됨 → 텔레그램·문자 안내 */
window.WG_CFG = { endpoint: '', apiKey: '', botLink: 'https://t.me/kangpro3min_bot?start=C6CBY2_home' };   // 12/21 임시: 신청은 텔레그램 비서로
(function () {
  var t0 = Date.now();
  window.WG_SUBMIT = function (lead) {
    var C = window.WG_CFG || {}, test = /[?&]test=1/.test(location.search);
    var day = new Date().toISOString().slice(0, 10), k = 'wg_n_' + day, n = +(localStorage.getItem(k) || 0);
    if (n >= 3) return Promise.reject({ wgMsg: '오늘은 이미 신청하셨어요. 담당자가 곧 연락드려요.' });
    if (Date.now() - t0 < 3000) return Promise.reject({});
    if (!C.endpoint) return Promise.reject({});
    var f = { menu: lead.menu, styles: (lead.styles || []).join(', '), sectors: (lead.sectors || []).join(', '), hold: String(lead.hold || '').slice(0, 80),
              phone: lead.phone, source: '홈페이지', test: test ? '1' : '', ua: navigator.userAgent.slice(0, 120), at: new Date().toISOString() };
    var fields = {}; Object.keys(f).forEach(function (x) { fields[x] = { stringValue: String(f[x]) }; });
    return fetch(C.endpoint + (C.apiKey ? '?key=' + C.apiKey : ''), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields }) })
      .then(function (r) { if (!r.ok) throw {}; localStorage.setItem(k, String(n + 1)); return true; });
  };
})();
