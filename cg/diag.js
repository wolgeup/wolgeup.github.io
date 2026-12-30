/* ★12/30 코인 홈페이지 '셀프 코인진단' 탭 — 미리 만든 diag.json 만 읽음(AI 호출 0)
   점수 = 추세 40 + 거래량 30 + RSI 30 = 100 · 권유 말 없이 상태만 설명 */
(function () {
  var BOX = null, D = null, P = null, ROWS = [], SUG = [], SEL = -1;
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cho(s) { var o = ''; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i) - 0xAC00; o += (c >= 0 && c < 11172) ? CHO[Math.floor(c / 588)] : s[i]; } return o; }
  function norm(s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); }
  function fp(x) { x = +x; return x >= 100 ? Math.round(x).toLocaleString('ko-KR') : x >= 1 ? x.toLocaleString('ko-KR', { maximumFractionDigits: 2 }) : x.toPrecision(4).replace(/0+$/, ''); }
  function load() {
    if (!P) P = fetch('diag.json?t=' + Math.floor(Date.now() / 600000), { cache: 'no-store' }).then(function (r) { return r.json(); })
      .then(function (d) { D = d; ROWS = (d.list || []).map(function (x) { return { s: x[0], n: x[1], e: x[2], k: norm(x[1]), ch: cho(norm(x[1])), t: x[0].toLowerCase(), en: norm(x[2]) }; }); return d; })
      .catch(function () { P = null; return null; });
    return P;
  }
  function search(q) {
    q = norm(q); if (!q) return [];
    var isCho = /^[ㄱ-ㅎ]+$/.test(q), out = [];
    ROWS.forEach(function (r, i) {
      var s = -1;
      if (r.t === q || r.k === q) s = 0;
      else if (r.t.indexOf(q) === 0) s = 1;
      else if (r.k.indexOf(q) === 0) s = 2;
      else if (r.k.indexOf(q) > 0) s = 3;
      else if (r.en.indexOf(q) === 0) s = 4;
      else if (isCho && r.ch.indexOf(q) >= 0) s = 5;
      if (s >= 0) out.push([s, i, r]);
    });
    out.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    return out.slice(0, 8).map(function (x) { return x[2]; });
  }
  var CARD = 'background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:10px;min-width:0';
  function make() {
    var b = document.createElement('div');
    b.style.cssText = 'display:flex;flex-direction:column;gap:14px;min-width:0';
    b.innerHTML =
      '<form id="dq-f" autocomplete="off" style="display:flex;gap:8px;position:relative">' +
      '<input id="dq" type="search" enterkeyhint="search" placeholder="예: 비트코인 · BTC · 리플" aria-label="코인 이름 또는 약자" style="flex:1;min-width:0;min-height:50px">' +
      '<button type="submit" class="cbtn on" style="min-height:50px;border-radius:12px;padding:0 18px;font-size:16px">진단</button>' +
      '<div id="dq-s" style="display:none;position:absolute;left:0;right:0;top:56px;z-index:20;background:var(--card);border:1px solid var(--acc2);border-radius:12px;overflow:hidden"></div></form>' +
      '<div id="dq-top" style="display:flex;gap:6px;flex-wrap:wrap"></div><div id="dq-r"></div>';
    return b;
  }
  function sug(list) {
    SUG = list; SEL = -1; var s = document.getElementById('dq-s');
    if (!list.length) { s.style.display = 'none'; return; }
    s.innerHTML = list.map(function (r, i) { return '<div data-i="' + i + '" style="padding:12px 14px;cursor:pointer;border-top:' + (i ? '1px solid var(--line)' : '0') + ';font-size:15px"><b>' + esc(r.n) + '</b> <span style="color:var(--sub);font-size:13px">' + esc(r.s) + '</span></div>'; }).join('');
    s.style.display = 'block';
    Array.prototype.forEach.call(s.children, function (el) { el.onmousedown = function (e) { e.preventDefault(); pick(SUG[+el.getAttribute('data-i')]); }; });
  }
  function bar(lab, got, max, txt) {
    var w = Math.round(got / max * 100);
    return '<div style="display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--line);padding-top:10px">' +
      '<div style="display:flex;justify-content:space-between;align-items:baseline"><strong style="font-size:16px">' + lab + '</strong><span style="font-weight:900;font-size:17px;color:var(--acc)">' + got + '<span style="font-size:12px;color:var(--sub)"> / ' + max + '</span></span></div>' +
      '<div style="height:10px;border-radius:6px;background:var(--inp);overflow:hidden"><div style="height:100%;width:' + w + '%;background:linear-gradient(90deg,var(--acc2),var(--acc))"></div></div>' +
      '<p style="margin:0;font-size:14.5px;line-height:1.6;color:var(--txt);word-break:keep-all">' + esc(txt) + '</p></div>';
  }
  function spark(c, m20) {
    if (!c || c.length < 2) return '';
    var W = 320, Hh = 90, lo = Math.min.apply(null, c), hi = Math.max.apply(null, c), sp = (hi - lo) || 1;
    var pts = c.map(function (v, i) { return (i / (c.length - 1) * W).toFixed(1) + ',' + (Hh - 6 - (v - lo) / sp * (Hh - 12)).toFixed(1); }).join(' ');
    var up = c[c.length - 1] >= c[0], col = up ? '#ff6b6b' : '#60a5fa';
    return '<svg viewBox="0 0 ' + W + ' ' + Hh + '" style="width:100%;height:auto;display:block" aria-label="최근 60일 종가 흐름"><polyline fill="none" stroke="' + col + '" stroke-width="2" points="' + pts + '"/></svg>' +
      '<span style="font-size:12px;color:var(--sub)">최근 ' + c.length + '일 하루 종가 흐름</span>';
  }
  function grade(t) { return t >= 80 ? '흐름·관심·힘 모두 강한 편' : t >= 60 ? '대체로 좋은 편' : t >= 40 ? '보통' : '약한 편'; }
  function pick(r) {
    if (!r) return; sug([]); var q = document.getElementById('dq'); q.value = r.n;
    var s = D.s[r.s], out = document.getElementById('dq-r');
    if (!s) { out.innerHTML = '<div class="empty">진단 자료가 없는 코인이에요.</div>'; return; }
    var chg = s.chg, cc = chg >= 0 ? '#ff6b6b' : '#60a5fa';
    out.innerHTML = '<div style="' + CARD + '">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap"><div><div style="font-size:22px;font-weight:900">' + esc(r.n) + ' <span style="font-size:14px;color:var(--sub)">' + esc(r.s) + '</span></div>' +
      '<div style="font-size:15px">' + fp(s.p) + '원 <span style="color:' + cc + ';font-weight:700">' + (chg >= 0 ? '+' : '') + chg.toFixed(2) + '%</span> <span style="font-size:12px;color:var(--sub)">(24시간)</span></div></div>' +
      '<div style="text-align:center;min-width:110px;border:2px solid var(--acc);border-radius:16px;padding:8px 14px;box-shadow:0 0 18px var(--glow)"><div style="font-size:12px;color:var(--sub)">종합 점수</div><div style="font-size:38px;font-weight:900;line-height:1.1" class="acc">' + s.total + '</div><div style="font-size:12px;color:var(--sub)">/ 100 · ' + grade(s.total) + '</div></div></div>' +
      spark(s.c) +
      bar('추세', s.t, 40, s.tx) + bar('거래량', s.v, 30, s.vx) + bar('RSI', s.r, 30, s.rx) +
      '<p class="note" style="margin-top:4px">점수는 ' + esc((D.at || '').slice(5).replace('-', '/')) + ' 기준 공개 시세로 계산한 참고용이에요. 추세 = 지금가와 20일·60일 평균, 20일 평균선 기울기 · 거래량 = 최근 하루 거래대금 ÷ 20일 평균 · RSI = 14일. 투자 판단은 본인의 몫입니다.</p>' +
      '<button type="button" class="big" style="margin-top:4px" onclick="COIN_GO(\'free\')">이런 코인 급등 소식 무료로 받아보기</button></div>';
  }
  function attach() {
    var m = document.getElementById('diag-mount'); if (!m) return;
    if (!BOX) { BOX = make(); m.appendChild(BOX); }
    load().then(function (d) {
      if (!d) { document.getElementById('dq-r').innerHTML = '<div class="empty">진단 자료를 불러오지 못했어요. 잠시 뒤 다시 봐 주세요.</div>'; return; }
      var q = document.getElementById('dq'), f = document.getElementById('dq-f'), top = document.getElementById('dq-top');
      if (!top.innerHTML) top.innerHTML = '<span style="font-size:13px;color:var(--sub);align-self:center">거래 많은 코인:</span>' + ROWS.slice(0, 8).map(function (r, i) { return '<button type="button" class="cbtn" data-r="' + i + '">' + esc(r.n) + '</button>'; }).join('');
      Array.prototype.forEach.call(top.querySelectorAll('[data-r]'), function (b) { b.onclick = function () { pick(ROWS[+b.getAttribute('data-r')]); }; });
      q.oninput = function () { sug(search(q.value)); };
      q.onkeydown = function (e) {
        if (!SUG.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); SEL = (SEL + (e.key === 'ArrowDown' ? 1 : -1) + SUG.length) % SUG.length;
          Array.prototype.forEach.call(document.getElementById('dq-s').children, function (el, i) { el.style.background = i === SEL ? 'var(--line)' : ''; }); }
      };
      q.onblur = function () { setTimeout(function () { sug([]); }, 150); };
      f.onsubmit = function (e) { e.preventDefault(); var r = SEL >= 0 ? SUG[SEL] : search(q.value)[0]; if (r) pick(r); else document.getElementById('dq-r').innerHTML = '<div class="empty">찾는 코인이 없어요. 원화마켓 거래대금 상위 100개 코인만 진단해요.</div>'; };
    });
  }
  window.COIN_DIAG = { attach: attach };
})();
