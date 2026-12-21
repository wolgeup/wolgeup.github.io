/* 12/21 사장님: 신청은 홈페이지 안에서 끝 → 구글 폼(공개 응답 주소, 비밀값 없음)에 저장 → 부스 hp_intake.py 가 1분마다 가져가 주식비서 신청 기록·09:30 엑셀·담당 알림 */
window.WG_CFG = { form: "https://docs.google.com/forms/d/e/1FAIpQLSepoM2K3FddM5-wkhaBdjcKtKOs5-TA6IvuOQgZzWkO7OJhQg/formResponse", f: {"menu": "entry.838902664", "styles": "entry.1079846069", "sectors": "entry.1977846996", "hold": "entry.1797554537", "phone": "entry.1168505034", "test": "entry.576265946", "ua": "entry.1968324023", "at": "entry.510404095", "nonce": "entry.1437503063"} };
(function () {
  var t0 = Date.now();
  /* 12/21 사장님: 유튜브(롱폼·쇼츠·프로필·라이브)에서 온 신청 = 출처 꼬리표 ?from=yt_long_… → 이 창 안에선 계속 기억 → 신청 때 같이 저장 */
  try { var m = /[?&]from=([A-Za-z0-9_-]{1,64})/.exec(location.search); if (m) sessionStorage.setItem('wg_from', m[1]); } catch (e) {}
  window.WG_SUBMIT = function (lead) {
    var C = window.WG_CFG, test = /[?&]test=1/.test(location.search);
    var day = new Date().toISOString().slice(0, 10), k = 'wg_n_' + day, n = +(localStorage.getItem(k) || 0);
    if (n >= 3 && !test) return Promise.reject({ wgMsg: '오늘은 이미 신청하셨어요. 곧 연락드려요.' });
    if (Date.now() - t0 < 3000) return Promise.reject({});
    var v = { menu: lead.menu, styles: (lead.styles || []).join(', '), sectors: (lead.sectors || []).join(', '), hold: String(lead.hold || '').slice(0, 80),
              phone: lead.phone, test: test ? '1' : '', ua: (function () { var f = ''; try { f = sessionStorage.getItem('wg_from') || ''; } catch (e) {} return (f ? 'from=' + f + ';' : '') + navigator.userAgent.slice(0, 110); })(), at: new Date().toISOString(), nonce: Math.random().toString(36).slice(2, 10) };
    var body = new URLSearchParams(); Object.keys(v).forEach(function (x) { body.append(C.f[x], String(v[x])); });
    var ctl = new AbortController(); var to = setTimeout(function () { ctl.abort(); }, 15000);
    return fetch(C.form, { method: 'POST', mode: 'no-cors', body: body, signal: ctl.signal })
      .then(function () { clearTimeout(to); localStorage.setItem(k, String(n + 1)); return true; });
  };
})();
