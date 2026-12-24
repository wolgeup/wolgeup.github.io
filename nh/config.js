/* 주식으로 노후준비 홈페이지 — 신청 저장(구글 폼 → 부스 hp_intake.py) · 금쪽 홈페이지 config.js 그대로 따라함
   · 다른 점: ① 신청 기록 ua 맨 앞 'site=nh;' (노후 신청 구분) ② 꼬리표 없으면 from=nh_site ③ 저장 이름 nh_* ④ 방문 기록 경로 앞 'nh'
   ★ 시안 스위치: 아래 SIAN = true 이면 신청 저장·방문 기록 전부 안 함(네트워크 X, 신청 완료 화면만 보임) → 공개할 때 false 로 */
var SIAN = false;  // ★12/24 사장님 OK → 공개(wolgeup.github.io/nh/)
window.WG_SIAN = SIAN;
window.WG_CFG = { form: "https://docs.google.com/forms/d/e/1FAIpQLSepoM2K3FddM5-wkhaBdjcKtKOs5-TA6IvuOQgZzWkO7OJhQg/formResponse", f: {"menu": "entry.838902664", "styles": "entry.1079846069", "sectors": "entry.1977846996", "hold": "entry.1797554537", "phone": "entry.1168505034", "test": "entry.576265946", "ua": "entry.1968324023", "at": "entry.510404095", "nonce": "entry.1437503063"} };
(function () {
  var t0 = Date.now();
  /* 출처 꼬리표 ?from=nh_long_… → 이 창 안에선 계속 기억 → 신청 때 같이 저장 · 꼬리표 없으면 nh_site */
  try { var m = /[?&]from=([A-Za-z0-9_-]{1,64})/.exec(location.search); if (m) sessionStorage.setItem('nh_from', m[1]); else if (!sessionStorage.getItem('nh_from')) sessionStorage.setItem('nh_from', 'nh_site'); } catch (e) {}
  try { var mv = /[?&]v=([A-Za-z0-9_-]{6,20})/.exec(location.search); if (mv) sessionStorage.setItem('nh_v', mv[1]); } catch (e) {}
  try { if (document.referrer && !sessionStorage.getItem('nh_ref')) { var rh0 = new URL(document.referrer).hostname; if (rh0 && rh0 !== location.hostname) sessionStorage.setItem('nh_ref', rh0); } } catch (e) {}
  /* 방문 통계 — 시안(SIAN)일 땐 안 보냄 */
  try {
    if (!SIAN && !/[?&]test=1/.test(location.search) && /github\.io$/.test(location.hostname)) {
      var dk = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), first = '0', fr = '', rf = '';
      try { if (localStorage.getItem('nh_vday') !== dk) { localStorage.setItem('nh_vday', dk); first = '1'; } } catch (e) {}
      try { fr = sessionStorage.getItem('nh_from') || ''; } catch (e) {}
      try { if (document.referrer) { var rh = new URL(document.referrer).hostname; if (rh !== location.hostname) rf = rh; } } catch (e) {}
      var vb = new URLSearchParams(); vb.append('entry.1019548185', 'nh' + location.pathname); vb.append('entry.1912669747', fr); vb.append('entry.1686891914', rf); vb.append('entry.1427722537', first);
      fetch('https://docs.google.com/forms/d/e/1FAIpQLSdXJwBU41trB9OCQ8otX8lDH6TwDDX7a9DSqB9p4pfMZuGusA/formResponse', { method: 'POST', mode: 'no-cors', body: vb, keepalive: true }).catch(function () {});
    }
  } catch (e) {}
  window.WG_SUBMIT = function (lead) {
    if (SIAN) { window.NH_LAST_LEAD = lead; return new Promise(function (ok) { setTimeout(function () { ok(true); }, 400); }); }   // ★ 시안: 저장 안 함(시험용으로 마지막 신청 내용만 기억)
    var C = window.WG_CFG, test = /[?&]test=1/.test(location.search);
    var day = new Date().toISOString().slice(0, 10), k = 'nh_n_' + day, n = +(localStorage.getItem(k) || 0);
    if (n >= 3 && !test) return Promise.reject({ wgMsg: '오늘은 이미 신청하셨어요. 곧 연락드려요.' });
    if (Date.now() - t0 < 3000) return Promise.reject({});
    var v = { menu: lead.menu, styles: (lead.styles || []).join(', '), sectors: (lead.sectors || []).join(', '), hold: String(lead.hold || '').slice(0, 80),
              phone: lead.phone, test: test ? '1' : '', ua: (function () { var f = '', vv = '', rr = ''; try { f = sessionStorage.getItem('nh_from') || 'nh_site'; vv = sessionStorage.getItem('nh_v') || ''; rr = sessionStorage.getItem('nh_ref') || ''; } catch (e) {} return 'site=nh;' + (f ? 'from=' + f + ';' : '') + (vv ? 'v=' + vv + ';' : '') + (rr ? 'ref=' + rr.slice(0, 40) + ';' : '') + navigator.userAgent.slice(0, 90); })(), at: new Date().toISOString(), nonce: Math.random().toString(36).slice(2, 10) };
    var body = new URLSearchParams(); Object.keys(v).forEach(function (x) { body.append(C.f[x], String(v[x])); });
    var ctl = new AbortController(); var to = setTimeout(function () { ctl.abort(); }, 15000);
    return fetch(C.form, { method: 'POST', mode: 'no-cors', body: body, signal: ctl.signal })
      .then(function () { clearTimeout(to); localStorage.setItem(k, String(n + 1)); return true; });
  };
})();
