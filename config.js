/* 12/21 사장님: 신청은 홈페이지 안에서 끝 → 구글 폼(공개 응답 주소, 비밀값 없음)에 저장 → 부스 hp_intake.py 가 1분마다 가져가 주식비서 신청 기록·09:30 엑셀·담당 알림 */
window.WG_CFG = { form: "https://docs.google.com/forms/d/e/1FAIpQLSepoM2K3FddM5-wkhaBdjcKtKOs5-TA6IvuOQgZzWkO7OJhQg/formResponse", f: {"menu": "entry.838902664", "styles": "entry.1079846069", "sectors": "entry.1977846996", "hold": "entry.1797554537", "phone": "entry.1168505034", "test": "entry.576265946", "ua": "entry.1968324023", "at": "entry.510404095", "nonce": "entry.1437503063"} };
(function () {
  var t0 = Date.now();
  /* 12/21 사장님: 유튜브(롱폼·쇼츠·프로필·라이브)에서 온 신청 = 출처 꼬리표 ?from=yt_long_… → 이 창 안에선 계속 기억 → 신청 때 같이 저장 */
  try { var m = /[?&]from=([A-Za-z0-9_-]{1,64})/.exec(location.search); if (m) sessionStorage.setItem('wg_from', m[1]); } catch (e) {}
  /* ★12/24 사장님: 영상 번호(?v=영상ID) · 꼬리표 없을 때 들어온 이전 페이지(document.referrer 사이트 이름) → 이 창 안에선 기억 → 신청 때 같이 저장 */
  try { var mv = /[?&]v=([A-Za-z0-9_-]{6,20})/.exec(location.search); if (mv) sessionStorage.setItem('wg_v', mv[1]); } catch (e) {}
  try { if (document.referrer && !sessionStorage.getItem('wg_ref')) { var rh0 = new URL(document.referrer).hostname; if (rh0 && rh0 !== location.hostname) sessionStorage.setItem('wg_ref', rh0); } } catch (e) {}
  /* 12/22 사장님: 방문 통계(무료·로그인 X) — 페이지·출처 꼬리표·들어온 사이트 이름·오늘 첫 방문 여부만 → 방문 기록 구글 폼 (IP·기기·번호 X · ?test=1 은 안 셈) */
  try {
    if (!/[?&]test=1/.test(location.search) && /github\.io$/.test(location.hostname)) {
      var dk = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), first = '0', fr = '', rf = '';
      try { if (localStorage.getItem('wg_vday') !== dk) { localStorage.setItem('wg_vday', dk); first = '1'; } } catch (e) {}
      try { fr = sessionStorage.getItem('wg_from') || ''; } catch (e) {}
      try { if (document.referrer) { var rh = new URL(document.referrer).hostname; if (rh !== location.hostname) rf = rh; } } catch (e) {}
      var vb = new URLSearchParams(); vb.append('entry.1019548185', location.pathname); vb.append('entry.1912669747', fr); vb.append('entry.1686891914', rf); vb.append('entry.1427722537', first);
      fetch('https://docs.google.com/forms/d/e/1FAIpQLSdXJwBU41trB9OCQ8otX8lDH6TwDDX7a9DSqB9p4pfMZuGusA/formResponse', { method: 'POST', mode: 'no-cors', body: vb, keepalive: true }).catch(function () {});
    }
  } catch (e) {}
  window.WG_SUBMIT = function (lead) {
    var C = window.WG_CFG, test = /[?&]test=1/.test(location.search);
    var day = new Date().toISOString().slice(0, 10), k = 'wg_n_' + day, n = +(localStorage.getItem(k) || 0);
    if (n >= 3 && !test) return Promise.reject({ wgMsg: '오늘은 이미 신청하셨어요. 곧 연락드려요.' });
    if (Date.now() - t0 < 3000) return Promise.reject({});
    var v = { menu: lead.menu, styles: (lead.styles || []).join(', '), sectors: (lead.sectors || []).join(', '), hold: String(lead.hold || '').slice(0, 80),
              phone: lead.phone, test: test ? '1' : '', ua: (function () { var f = '', vv = '', rr = ''; try { f = sessionStorage.getItem('wg_from') || ''; vv = sessionStorage.getItem('wg_v') || ''; rr = sessionStorage.getItem('wg_ref') || ''; } catch (e) {} return (f ? 'from=' + f + ';' : '') + (vv ? 'v=' + vv + ';' : '') + (rr ? 'ref=' + rr.slice(0, 40) + ';' : '') + navigator.userAgent.slice(0, 90); })(), at: new Date().toISOString(), nonce: Math.random().toString(36).slice(2, 10) };
    var body = new URLSearchParams(); Object.keys(v).forEach(function (x) { body.append(C.f[x], String(v[x])); });
    var ctl = new AbortController(); var to = setTimeout(function () { ctl.abort(); }, 15000);
    return fetch(C.form, { method: 'POST', mode: 'no-cors', body: body, signal: ctl.signal })
      .then(function () { clearTimeout(to); localStorage.setItem(k, String(n + 1)); return true; });
  };
})();
