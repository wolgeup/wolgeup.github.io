/* ★12/29 사장님: VIP 홈페이지 '셀프 종목진단' 탭 — 원본 = 다른 사이트 진단 화면 그대로(미리 만든 diag/*.json 만 읽음 · AI 호출 0)
   · 색만 VIP 검정·금색 · 아래 버튼 = 이 페이지 'VIP 정보 받기' 탭으로(관심 종목 미리 채움) */
(function () {
  var BOX = null, IDX = null, IDX_P = null, CUR = null, SUG = [], SEL = -1;
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cho(s) { var o = ''; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i) - 0xAC00; o += (c >= 0 && c < 11172) ? CHO[Math.floor(c / 588)] : s[i]; } return o; }
  function norm(s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); }
  function loadIdx() {
    if (!IDX_P) IDX_P = fetch('diag/index.json?t=' + Math.floor(Date.now() / 600000), { cache: 'no-store' }).then(function (r) { return r.json(); })
      .then(function (d) { IDX = d; IDX.rows = (d.list || []).map(function (x) { return { c: x[0], n: x[1], m: x[2] === 'P' ? '코스피' : '코스닥', k: norm(x[1]), ch: cho(norm(x[1])) }; }); return IDX; })
      .catch(function () { IDX_P = null; return null; });
    return IDX_P;
  }
  function search(q) {
    q = norm(q); if (!q || !IDX) return [];
    var isCho = /^[ㄱ-ㅎ]+$/.test(q), out = [];
    IDX.rows.forEach(function (r) {
      var s = -1;
      if (r.c === q || r.k === q) s = 0;
      else if (/^\d+$/.test(q) && r.c.indexOf(q) === 0) s = 1;
      else if (r.k.indexOf(q) === 0) s = 2;
      else if (r.k.indexOf(q) > 0) s = 3;
      else if (isCho && r.ch.indexOf(q) >= 0) s = r.ch.indexOf(q) === 0 ? 4 : 5;
      if (s >= 0) out.push([s, r.n.length, r]);
    });
    out.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    return out.slice(0, 8).map(function (x) { return x[2]; });
  }
  var CARD = 'background: #111014; border: 1px solid #3a2f17; border-radius: 14px; padding: 16px; display: flex; flex-direction: column; gap: 10px; min-width: 0';
  var H3 = 'margin: 0; font-size: 18px; font-weight: 800; color: #f3eee2';
  var TXT = 'margin: 0; font-size: 15px; line-height: 1.65; color: #d9d2c0; word-break: keep-all; overflow-wrap: anywhere';
  function make() {
    var b = document.createElement('div');
    b.id = 'diag-ui'; b.style.cssText = 'display: flex; flex-direction: column; gap: 14px; min-width: 0';
    b.innerHTML =
      '<form id="diag-form" autocomplete="off" style="display: flex; gap: 8px; min-width: 0; position: relative">' +
      '<input id="diag-q" type="search" enterkeyhint="search" placeholder="예: 삼성전자 · 076610" aria-label="종목명 또는 코드" style="flex: 1; min-width: 0; min-height: 50px; padding: 0 16px; border-radius: 12px; border: 1px solid #4a3c1e; background: #0a090c; color: #f3eee2; font-size: 17px; font-family: inherit; outline: none">' +
      '<button type="submit" style="min-height: 50px; padding: 0 18px; border-radius: 12px; border: 1px solid #e8c169; background: #e8c169; color: #1a1204; font-size: 16px; font-weight: 800; cursor: pointer; font-family: inherit; white-space: nowrap">진단 보기</button>' +
      '<div id="diag-sug" style="display: none; position: absolute; left: 0; right: 0; top: 56px; z-index: 20; background: #0a090c; border: 1px solid #4a3c1e; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,.5)"></div>' +
      '</form>' +
      '<div id="diag-chips" style="display: flex; flex-wrap: wrap; gap: 8px"></div>' +
      '<div id="diag-out" style="display: flex; flex-direction: column; gap: 14px; min-width: 0"></div>';
    var f = b.querySelector('#diag-form'), q = b.querySelector('#diag-q');
    q.addEventListener('input', function () { loadIdx().then(function () { SUG = search(q.value); SEL = -1; drawSug(); }); });
    q.addEventListener('focus', function () { loadIdx(); });
    q.addEventListener('keydown', function (e) {
      if (e.isComposing) return;
      if (e.key === 'ArrowDown' && SUG.length) { SEL = Math.min(SUG.length - 1, SEL + 1); drawSug(); e.preventDefault(); }
      else if (e.key === 'ArrowUp' && SUG.length) { SEL = Math.max(0, SEL - 1); drawSug(); e.preventDefault(); }
      else if (e.key === 'Escape') { SUG = []; drawSug(); }
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); e.stopPropagation();
      loadIdx().then(function () {
        var list = search(q.value), pick = SUG[SEL >= 0 ? SEL : 0] || list[0];
        if (!q.value.trim()) return;
        if (!pick) { SUG = []; drawSug(); out('<div style="' + CARD + '"><p style="' + TXT + '">\'' + esc(q.value.trim()) + '\' 종목을 찾지 못했어요. 종목명을 다시 확인해 주세요.<br><span style="font-size: 13px; color: #a89f8a">코스피·코스닥 보통주만 있어요(ETF·ETN·스팩·리츠·우선주 제외).</span></p></div>'); return; }
        choose(pick);
      });
    });
    document.addEventListener('click', function (e) { if (BOX && !BOX.querySelector('#diag-form').contains(e.target)) { SUG = []; drawSug(); } });
    var chips = b.querySelector('#diag-chips');
    [['005930', '삼성전자'], ['000660', 'SK하이닉스'], ['005380', '현대차'], ['035420', 'NAVER']].forEach(function (x) {
      var c = document.createElement('button'); c.type = 'button'; c.textContent = x[1];
      c.style.cssText = 'min-height: 38px; padding: 0 14px; border-radius: 999px; border: 1px solid #4a3c1e; background: transparent; color: #d9d2c0; font-size: 14px; font-weight: 700; cursor: pointer; font-family: inherit';
      c.addEventListener('click', function () { choose({ c: x[0], n: x[1] }); });
      chips.appendChild(c);
    });
    return b;
  }
  function drawSug() {
    var s = BOX && BOX.querySelector('#diag-sug'); if (!s) return;
    if (!SUG.length) { s.style.display = 'none'; s.innerHTML = ''; return; }
    s.innerHTML = SUG.map(function (r, i) {
      return '<button type="button" data-i="' + i + '" style="display: flex; width: 100%; justify-content: space-between; gap: 10px; align-items: center; min-height: 46px; padding: 0 16px; border: 0; border-bottom: 1px solid #2a2214; background: ' + (i === SEL ? '#241d10' : 'transparent') + '; color: #f3eee2; font-size: 16px; font-family: inherit; cursor: pointer; text-align: left"><span style="font-weight: 700">' + esc(r.n) + '</span><span style="font-size: 13px; color: #a89f8a">' + r.c + ' · ' + r.m + '</span></button>';
    }).join('');
    s.style.display = 'block';
    Array.prototype.forEach.call(s.querySelectorAll('button'), function (bt) {
      bt.addEventListener('click', function (e) { e.preventDefault(); choose(SUG[+bt.getAttribute('data-i')]); });
    });
  }
  function out(html) { var o = BOX.querySelector('#diag-out'); o.innerHTML = html; }
  function choose(r) {
    SUG = []; drawSug();
    var q = BOX.querySelector('#diag-q'); q.value = r.n; try { q.blur(); } catch (_) {}
    out('<div style="' + CARD + '"><p style="' + TXT + '">' + esc(r.n) + ' 진단 불러오는 중…</p></div>');
    var v = (IDX && IDX.v) || Math.floor(Date.now() / 600000);
    fetch('diag/s/' + r.c + '.json?v=' + v, { cache: 'no-store' }).then(function (x) { if (!x.ok) throw 0; return x.json(); })
      .then(function (d) { CUR = d; render(d); })
      .catch(function () { out('<div style="' + CARD + '"><p style="' + TXT + '">' + esc(r.n) + ' 자료를 아직 만들지 못했어요. 잠시 뒤 다시 봐 주세요.</p></div>'); });
  }
  function spark(sp) {
    if (!sp || sp.length < 2) return '';
    var mn = Math.min.apply(null, sp), mx = Math.max.apply(null, sp), W = 300, Hh = 60, n = sp.length;
    var pts = sp.map(function (v, i) { return (i / (n - 1) * W).toFixed(1) + ',' + (mx > mn ? (Hh - 4 - (v - mn) / (mx - mn) * (Hh - 8)) : Hh / 2).toFixed(1); }).join(' ');
    var up = sp[n - 1] >= sp[0];
    return '<svg viewBox="0 0 ' + W + ' ' + Hh + '" preserveAspectRatio="none" style="width: 100%; height: 60px; display: block"><polyline fill="none" stroke="' + (up ? '#ff6b6b' : '#6ea8ff') + '" stroke-width="2" points="' + pts + '"/></svg>';
  }
  function render(d) {
    var F = d.fin || {}, V = d.val || {}, C = d.chart, h = [];
    var dd = d.asof ? d.asof.slice(5).replace('-', '/') : '';
    h.push('<div style="' + CARD + '; border-color: #e8c169">' +
      '<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px 12px">' +
      '<strong style="font-size: 24px; font-weight: 900; color: #f3eee2">' + esc(d.n) + ' <span style="font-size: 14px; color: #a89f8a; font-weight: 400">' + d.c + ' · ' + esc(d.mk) + (d.ind ? ' · ' + esc(d.ind) : '') + '</span></strong>' +
      (d.close ? '<span style="font-family: \'Noto Sans KR\', sans-serif; font-size: 20px; font-weight: 700; color: #f3eee2">' + esc(d.close) + ' <span style="font-size: 12px; color: #a89f8a; font-weight: 400">' + esc(dd) + ' 종가</span></span>' : '') +
      '</div>' +
      (d.risk && d.risk.length ? '<div style="display: flex; flex-wrap: wrap; gap: 6px">' + d.risk.map(function (x) { return '<span style="font-size: 13px; font-weight: 800; padding: 3px 9px; border-radius: 8px; border: 1px solid ' + (x.lvl === 'hi' ? '#ff5a5f; color: #ff8a8d' : '#f0a35c; color: #f5bd85') + '">⚠ ' + esc(x.t) + '</span>'; }).join('') + '</div>' : '') +
      '</div>');
    // ① 재무·실적
    var t = F.tbl, tb = '';
    if (t && t.rows && t.rows.length) {
      tb = '<div style="overflow-x: auto; min-width: 0"><table style="width: 100%; border-collapse: collapse; font-size: 14px; min-width: 0">' +
        '<tr><th style="text-align: left; padding: 6px 4px; color: #a89f8a; font-weight: 600; border-bottom: 1px solid #3a2f17">연간</th>' + t.cols.map(function (c) { return '<th style="text-align: right; padding: 6px 4px; color: #a89f8a; font-weight: 600; border-bottom: 1px solid #3a2f17">' + esc(c) + '</th>'; }).join('') + '</tr>' +
        t.rows.map(function (r) { return '<tr><td style="padding: 7px 4px; color: #d9d2c0; font-weight: 700; border-bottom: 1px solid #2a2214; white-space: nowrap">' + esc(r.t) + '</td>' + r.v.map(function (v, i) { return '<td style="text-align: right; padding: 7px 4px; border-bottom: 1px solid #2a2214; white-space: nowrap; font-family: \'Noto Sans KR\', sans-serif; color: ' + (r.neg[i] ? '#6ea8ff' : '#f3eee2') + '">' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</table></div>';
    }
    h.push('<div style="' + CARD + '">' +
      '<h3 style="' + H3 + '">① 재무·실적</h3>' +
      (F.head ? '<p style="margin: 0; font-size: 17px; line-height: 1.55; font-weight: 800; color: #f0d48a; word-break: keep-all">' + esc(F.head) + '</p>' : '') +
      tb +
      (F.lines || []).map(function (l) { return '<p style="' + TXT + '">· ' + esc(l) + '</p>'; }).join('') +
      (F.q ? '<p style="' + TXT + '">· ' + esc(F.q) + '</p>' : '') +
      '<div style="border-top: 1px dashed #3a2f17; padding-top: 10px; display: flex; flex-direction: column; gap: 6px">' +
      '<strong style="font-size: 15px; color: #f3eee2">PER · PBR (' + esc(dd) + ' 종가 기준)</strong>' +
      (V.lines || []).map(function (l) { return '<p style="' + TXT + '">· ' + esc(l) + '</p>'; }).join('') +
      (V.how ? '<p style="margin: 0; font-size: 12px; line-height: 1.6; color: #a89f8a">' + esc(V.how) + '</p>' : '') +
      '</div></div>');
    // ② 차트 위치
    if (C) {
      var p = Math.max(0, Math.min(1, C.pos || 0)) * 100;
      h.push('<div style="' + CARD + '">' +
        '<h3 style="' + H3 + '">② 차트 위치</h3>' +
        '<p style="' + TXT + '">' + esc(C.line) + '</p>' +
        '<div style="display: flex; flex-direction: column; gap: 4px"><div style="position: relative; height: 10px; border-radius: 999px; background: linear-gradient(90deg, #2a2214, #4a3c1e)"><span style="position: absolute; top: -4px; left: calc(' + p.toFixed(1) + '% - 9px); width: 18px; height: 18px; border-radius: 50%; background: #e8c169; border: 2px solid #1a1204"></span></div>' +
        '<div style="display: flex; justify-content: space-between; font-size: 12px; color: #a89f8a"><span>1년 저점 ' + esc(C.lo) + '</span><span>1년 고점 ' + esc(C.hi) + '</span></div></div>' +
        spark(C.sp) + '</div>');
    } else h.push('<div style="' + CARD + '"><h3 style="' + H3 + '">② 차트 위치</h3><p style="' + TXT + '">최근 1년 거래 자료가 없어 계산하지 않았어요(장기 거래정지·신규 상장 등).</p></div>');
    // ③ 위험 공시
    h.push('<div style="' + CARD + '">' +
      '<h3 style="' + H3 + '">③ 위험 공시</h3>' +
      (d.risk && d.risk.length ? d.risk.map(function (x) {
        return '<p style="' + TXT + '"><strong style="color: ' + (x.lvl === 'hi' ? '#ff8a8d' : '#f5bd85') + '">⚠ ' + esc(x.t) + '</strong> · ' + esc(x.d) +
          (x.url ? ' <a href="' + esc(x.url) + '" target="_blank" rel="noopener" style="color: #e8c169; font-weight: 700; text-decoration: none; white-space: nowrap">원문 보기</a>' : '') + '</p>';
      }).join('') : '<p style="' + TXT + '">✅ ' + esc(d.riskNone || '') + '</p>') +
      '</div>');
    // ④ 수급
    if (d.flow && d.flow.length) h.push('<div style="' + CARD + '">' +
      '<h3 style="' + H3 + '">④ 수급</h3>' +
      '<p style="' + TXT + '; font-weight: 700; color: #f3eee2">' + esc(d.flow[0]) + '</p>' +
      d.flow.slice(1).map(function (l) { return '<p style="' + TXT + '">· ' + esc(l) + '</p>'; }).join('') + '</div>');
    h.push('<a href="#vip" id="diag-consult" style="display: flex; align-items: center; justify-content: center; text-align: center; min-height: 60px; padding: 10px 18px; border-radius: 14px; background: linear-gradient(180deg,#fff0bd 0%,#e8c169 40%,#b8862f 100%); color: #1a1204; text-decoration: none; font-weight: 900; font-size: 18px; box-shadow: 0 0 24px rgba(232,193,105,.35); word-break: keep-all">더 자세한 매수·매도 타점은 VIP 정보 받기</a>');
    h.push('<p style="margin: 0; font-size: 12px; line-height: 1.7; color: #a89f8a">기준: ' + esc(d.asof) + ' 정규장 종가 · 매일 장 마감 뒤 자동 갱신 · ' + esc(d.src || '') + '<br>공개된 숫자를 정리한 참고용 정보이며 매수·매도 추천이 아닙니다. 투자 판단과 책임은 본인에게 있습니다.</p>');
    out(h.join(''));
    var a = BOX.querySelector('#diag-consult');
    if (a) a.addEventListener('click', function (e) { e.preventDefault(); consult(d.n); });
  }
  function consult(name) {
    if (window.VIP_GO) window.VIP_GO('vip', name); else location.hash = '#vip';
  }
  function attach() {
    var m = document.getElementById('diag-mount'); if (!m) return;
    if (!BOX) BOX = make();
    if (BOX.parentNode !== m) m.appendChild(BOX);
    loadIdx();
  }
  window.VIP_DIAG = { attach: attach };
})();
