/* 금쪽 주식상담소 — 내 종목 셀프 진단(육각형 점수판 + 항목 카드 + 자세히 보기) · 미리 만든 진단 파일만 읽음(AI 호출 0) · 아래 버튼 = 이 홈페이지 상담 흐름(종목명 미리 채움) */
(function () {
  var DIAG_BASE = 'https://wolgeup.github.io/diag/';
  var BOX = null, IDX = null, IDX_P = null, CUR = null, SUG = [], SEL = -1;
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cho(s) { var o = ''; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i) - 0xAC00; o += (c >= 0 && c < 11172) ? CHO[Math.floor(c / 588)] : s[i]; } return o; }
  function norm(s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); }
  function loadIdx() {
    if (!IDX_P) IDX_P = fetch(DIAG_BASE + 'index.json?t=' + Math.floor(Date.now() / 600000), { cache: 'no-store' }).then(function (r) { return r.json(); })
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
  var CARD = 'background: #261318; border: 1px solid #4d2229; border-radius: 14px; padding: 16px; display: flex; flex-direction: column; gap: 10px; min-width: 0';
  var H3 = 'margin: 0; font-size: 18px; font-weight: 800; color: #f7efe6';
  var TXT = 'margin: 0; font-size: 15px; line-height: 1.65; color: #ecdccd; word-break: keep-all; overflow-wrap: anywhere';
  function make() {
    var b = document.createElement('div');
    b.id = 'diag-ui'; b.style.cssText = 'display: flex; flex-direction: column; gap: 14px; min-width: 0';
    b.innerHTML =
      '<form id="diag-form" autocomplete="off" style="display: flex; gap: 8px; min-width: 0; position: relative">' +
      '<input id="diag-q" type="search" enterkeyhint="search" placeholder="예: 삼성전자 · 076610" aria-label="종목명 또는 코드" style="flex: 1; min-width: 0; min-height: 50px; padding: 0 16px; border-radius: 12px; border: 1px solid #6e3438; background: #170c10; color: #f7efe6; font-size: 17px; font-family: inherit; outline: none">' +
      '<button type="submit" style="min-height: 50px; padding: 0 18px; border-radius: 12px; border: 1px solid #f5c242; background: #f5c242; color: #120a0f; font-size: 16px; font-weight: 800; cursor: pointer; font-family: inherit; white-space: nowrap">진단 보기</button>' +
      '<div id="diag-sug" style="display: none; position: absolute; left: 0; right: 0; top: 56px; z-index: 20; background: #170c10; border: 1px solid #6e3438; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,.5)"></div>' +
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
        if (!pick) { SUG = []; drawSug(); out('<div style="' + CARD + '"><p style="' + TXT + '">\'' + esc(q.value.trim()) + '\' 종목을 찾지 못했어요. 종목명을 다시 확인해 주세요.<br><span style="font-size: 13px; color: #a8907f">코스피·코스닥 보통주만 있어요(ETF·ETN·스팩·리츠·우선주 제외).</span></p></div>'); return; }
        choose(pick);
      });
    });
    document.addEventListener('click', function (e) { if (BOX && !BOX.querySelector('#diag-form').contains(e.target)) { SUG = []; drawSug(); } });
    var chips = b.querySelector('#diag-chips');
    [['005930', '삼성전자'], ['000660', 'SK하이닉스'], ['005380', '현대차'], ['035420', 'NAVER']].forEach(function (x) {
      var c = document.createElement('button'); c.type = 'button'; c.textContent = x[1];
      c.style.cssText = 'min-height: 38px; padding: 0 14px; border-radius: 999px; border: 1px solid #6e3438; background: transparent; color: #ecdccd; font-size: 14px; font-weight: 700; cursor: pointer; font-family: inherit';
      c.addEventListener('click', function () { choose({ c: x[0], n: x[1] }); });
      chips.appendChild(c);
    });
    setTimeout(function () { try { example(); } catch (_) {} }, 0);   // ★12/24 사장님: 셀프 진단 첫 화면 = 삼성전자 예시 결과 바로(매일 자동 갱신 자료)
    return b;
  }
  function example() {
    if (!BOX || CUR) return;
    var v = (IDX && IDX.v) || Math.floor(Date.now() / 600000);
    fetch(DIAG_BASE + 's/005930.json?v=' + v, { cache: 'no-store' }).then(function (x) { if (!x.ok) throw 0; return x.json(); })
      .then(function (d) {
        if (CUR) return;                                   // 그 사이 손님이 다른 종목 고르면 덮지 않음
        CUR = d; render(d);
        var o = BOX.querySelector('#diag-out'), dd = d.asof ? (+d.asof.slice(5, 7)) + '/' + (+d.asof.slice(8, 10)) : '';
        var tag = document.createElement('div');
        tag.style.cssText = 'align-self: flex-start; padding: 6px 12px; border-radius: 999px; background: #1b2f57; border: 1px solid #3a5490; color: #e8c15c; font-size: 14px; font-weight: 800';
        tag.textContent = '예시: 삼성전자' + (dd ? ' (' + dd + ' 종가 기준)' : '') + ' · 위에서 내 종목을 찾아보세요';
        o.insertBefore(tag, o.firstChild);
      }).catch(function () {});
  }
  function drawSug() {
    var s = BOX && BOX.querySelector('#diag-sug'); if (!s) return;
    if (!SUG.length) { s.style.display = 'none'; s.innerHTML = ''; return; }
    s.innerHTML = SUG.map(function (r, i) {
      return '<button type="button" data-i="' + i + '" style="display: flex; width: 100%; justify-content: space-between; gap: 10px; align-items: center; min-height: 46px; padding: 0 16px; border: 0; border-bottom: 1px solid #3a1a20; background: ' + (i === SEL ? '#3a1820' : 'transparent') + '; color: #f7efe6; font-size: 16px; font-family: inherit; cursor: pointer; text-align: left"><span style="font-weight: 700">' + esc(r.n) + '</span><span style="font-size: 13px; color: #a8907f">' + r.c + ' · ' + r.m + '</span></button>';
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
    fetch(DIAG_BASE + 's/' + r.c + '.json?v=' + v, { cache: 'no-store' }).then(function (x) { if (!x.ok) throw 0; return x.json(); })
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
  function detail(d) {
    var F = d.fin || {}, V = d.val || {}, C = d.chart, h = [];
    var dd = d.asof ? d.asof.slice(5).replace('-', '/') : '';
    // ① 재무·실적
    var t = F.tbl, tb = '';
    if (t && t.rows && t.rows.length) {
      tb = '<div style="overflow-x: auto; min-width: 0"><table style="width: 100%; border-collapse: collapse; font-size: 14px; min-width: 0">' +
        '<tr><th style="text-align: left; padding: 6px 4px; color: #a8907f; font-weight: 600; border-bottom: 1px solid #4d2229">연간</th>' + t.cols.map(function (c) { return '<th style="text-align: right; padding: 6px 4px; color: #a8907f; font-weight: 600; border-bottom: 1px solid #4d2229">' + esc(c) + '</th>'; }).join('') + '</tr>' +
        t.rows.map(function (r) { return '<tr><td style="padding: 7px 4px; color: #ecdccd; font-weight: 700; border-bottom: 1px solid #3a1a20; white-space: nowrap">' + esc(r.t) + '</td>' + r.v.map(function (v, i) { return '<td style="text-align: right; padding: 7px 4px; border-bottom: 1px solid #3a1a20; white-space: nowrap; font-family: \'Space Grotesk\', sans-serif; color: ' + (r.neg[i] ? '#6ea8ff' : '#f7efe6') + '">' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</table></div>';
    }
    h.push('<div style="' + CARD + '">' +
      '<h3 style="' + H3 + '">① 재무·실적</h3>' +
      (F.head ? '<p style="margin: 0; font-size: 17px; line-height: 1.55; font-weight: 800; color: #ffd970; word-break: keep-all">' + esc(F.head) + '</p>' : '') +
      tb +
      (F.lines || []).map(function (l) { return '<p style="' + TXT + '">· ' + esc(l) + '</p>'; }).join('') +
      (F.q ? '<p style="' + TXT + '">· ' + esc(F.q) + '</p>' : '') +
      '<div style="border-top: 1px dashed #4d2229; padding-top: 10px; display: flex; flex-direction: column; gap: 6px">' +
      '<strong style="font-size: 15px; color: #f7efe6">PER · PBR (' + esc(dd) + ' 종가 기준)</strong>' +
      (V.lines || []).map(function (l) { return '<p style="' + TXT + '">· ' + esc(l) + '</p>'; }).join('') +
      (V.how ? '<p style="margin: 0; font-size: 12px; line-height: 1.6; color: #a8907f">' + esc(V.how) + '</p>' : '') +
      '</div></div>');
    // ② 차트 위치
    if (C) {
      var p = Math.max(0, Math.min(1, C.pos || 0)) * 100;
      h.push('<div style="' + CARD + '">' +
        '<h3 style="' + H3 + '">② 차트 위치</h3>' +
        '<p style="' + TXT + '">' + esc(C.line) + '</p>' +
        '<div style="display: flex; flex-direction: column; gap: 4px"><div style="position: relative; height: 10px; border-radius: 999px; background: linear-gradient(90deg, #4d2229, #6e3438)"><span style="position: absolute; top: -4px; left: calc(' + p.toFixed(1) + '% - 9px); width: 18px; height: 18px; border-radius: 50%; background: #f5c242; border: 2px solid #120a0f"></span></div>' +
        '<div style="display: flex; justify-content: space-between; font-size: 12px; color: #a8907f"><span>1년 저점 ' + esc(C.lo) + '</span><span>1년 고점 ' + esc(C.hi) + '</span></div></div>' +
        spark(C.sp) + '</div>');
    } else h.push('<div style="' + CARD + '"><h3 style="' + H3 + '">② 차트 위치</h3><p style="' + TXT + '">최근 1년 거래 자료가 없어 계산하지 않았어요(장기 거래정지·신규 상장 등).</p></div>');
    // ③ 위험 공시
    h.push('<div style="' + CARD + '">' +
      '<h3 style="' + H3 + '">③ 위험 공시</h3>' +
      (d.risk && d.risk.length ? d.risk.map(function (x) {
        return '<p style="' + TXT + '"><strong style="color: ' + (x.lvl === 'hi' ? '#ff8a8d' : '#f5bd85') + '">⚠ ' + esc(x.t) + '</strong> · ' + esc(x.d) +
          (x.url ? ' <a href="' + esc(x.url) + '" target="_blank" rel="noopener" style="color: #f5c242; font-weight: 700; text-decoration: none; white-space: nowrap">원문 보기</a>' : '') + '</p>';
      }).join('') : '<p style="' + TXT + '">✅ ' + esc(d.riskNone || '') + '</p>') +
      '</div>');
    // ④ 수급
    if (d.flow && d.flow.length) h.push('<div style="' + CARD + '">' +
      '<h3 style="' + H3 + '">④ 수급</h3>' +
      '<p style="' + TXT + '; font-weight: 700; color: #f7efe6">' + esc(d.flow[0]) + '</p>' +
      d.flow.slice(1).map(function (l) { return '<p style="' + TXT + '">· ' + esc(l) + '</p>'; }).join('') + '</div>');
    return h.join('');
    h.push('<a href="#consult" id="diag-consult" style="display: flex; align-items: center; justify-content: center; text-align: center; min-height: 60px; padding: 10px 18px; border-radius: 14px; background: linear-gradient(180deg,#ffe08a,#e0a420); color: #120a0f; text-decoration: none; font-weight: 900; font-size: 18px; box-shadow: 0 0 24px rgba(245,194,66,.45); word-break: keep-all">더 자세한 매수·매도 타점은 종목 상담 신청</a>');
    h.push('<div style="text-align: center; font-size: 13px; color: #cdb8a8; margin-top: -4px">내 종목에 공시 · 이슈 뜨면 문자로 바로 알림</div>');   // 12/24 사장님: 금쪽만
    h.push('<p style="margin: 0; font-size: 12px; line-height: 1.7; color: #a8907f">기준: ' + esc(d.asof) + ' 정규장 종가 · 매일 장 마감 뒤 자동 갱신 · ' + esc(d.src || '') + '<br>공개된 숫자를 정리한 참고용 정보이며 매수·매도 추천이 아닙니다. 투자 판단과 책임은 본인에게 있습니다.</p>');
    out(h.join(''));
    var a = BOX.querySelector('#diag-consult');
    if (a) a.addEventListener('click', function (e) { e.preventDefault(); consult(d.n); });
  }
  var SC_HI = '#ffd970', SC_MID = '#ecdccd', SC_LO = '#ff8a8d';
  function scol(s) { return s == null ? '#7a6258' : s >= 70 ? SC_HI : s >= 40 ? SC_MID : SC_LO; }
  function radar(S) {
    var ax = S.ax, n = ax.length, W = 300, cx = 150, cy = 140, R = 96, o = [];
    function pt(i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    [0.25, 0.5, 0.75, 1].forEach(function (k) {
      o.push('<polygon points="' + ax.map(function (_, i) { return pt(i, R * k).map(function (v) { return v.toFixed(1); }).join(','); }).join(' ') + '" fill="' + (k === 1 ? 'rgba(245,194,66,.04)' : 'none') + '" stroke="#5a2a30" stroke-width="1"/>');
    });
    ax.forEach(function (_, i) { var p = pt(i, R); o.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="#5a2a30" stroke-width="1"/>'); });
    var vp = ax.map(function (x, i) { var s = S.items[x[0]].s; return pt(i, R * Math.max(0.04, (s == null ? 0 : s) / 100)); });
    o.push('<polygon points="' + vp.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="rgba(245,194,66,.28)" stroke="#f5c242" stroke-width="2.5" stroke-linejoin="round"/>');
    vp.forEach(function (p) { o.push('<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.5" fill="#f5c242"/>'); });
    ax.forEach(function (x, i) {
      var p = pt(i, R + 26), s = S.items[x[0]].s, anc = Math.abs(p[0] - cx) < 8 ? 'middle' : (p[0] > cx ? 'start' : 'end');
      var dx = anc === 'start' ? -10 : anc === 'end' ? 10 : 0;
      o.push('<text x="' + (p[0] + dx).toFixed(1) + '" y="' + (p[1] - 2).toFixed(1) + '" text-anchor="' + anc + '" font-size="13" font-weight="700" fill="#ecdccd">' + esc(x[1]) + '</text>' +
        '<text x="' + (p[0] + dx).toFixed(1) + '" y="' + (p[1] + 14).toFixed(1) + '" text-anchor="' + anc + '" font-size="14" font-weight="800" fill="' + scol(s) + '" font-family="Space Grotesk, sans-serif">' + (s == null ? '-' : s) + '</text>');
    });
    return '<svg viewBox="0 0 ' + W + ' 290" style="width: 100%; max-width: 340px; height: auto; display: block; margin: 0 auto; overflow: visible" role="img" aria-label="6개 항목 점수 그래프">' + o.join('') + '</svg>';
  }
  function stars(k) { var s = ''; for (var i = 0; i < 5; i++) s += i < k ? '★' : '☆'; return s; }
  function render(d) {
    var S = d.score, h = [];
    var dd = d.asof ? d.asof.slice(5).replace('-', '/') : '';
    var top = '<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 4px 12px">' +
      '<strong style="font-size: 24px; font-weight: 900; color: #f7efe6">' + esc(d.n) + ' <span style="font-size: 13px; color: #a8907f; font-weight: 400">' + d.c + ' · ' + esc(d.mk) + (d.ind ? ' · ' + esc(d.ind) : '') + '</span></strong>' +
      (d.close ? '<span style="font-family: \'Space Grotesk\', sans-serif; font-size: 19px; font-weight: 700; color: #f7efe6">' + esc(d.close) + ' <span style="font-size: 12px; color: #a8907f; font-weight: 400">' + esc(dd) + ' 종가</span></span>' : '') + '</div>' +
      (d.risk && d.risk.length ? '<div style="display: flex; flex-wrap: wrap; gap: 6px">' + d.risk.map(function (x) { return '<span style="font-size: 13px; font-weight: 800; padding: 3px 9px; border-radius: 8px; border: 1px solid ' + (x.lvl === 'hi' ? '#ff5a5f; color: #ff8a8d' : '#f0a35c; color: #f5bd85') + '">⚠ ' + esc(x.t) + '</span>'; }).join('') + '</div>' : '');
    if (S && S.total != null) {
      top += '<div style="display: flex; flex-direction: column; align-items: center; gap: 6px; padding-top: 4px">' + radar(S) +
        '<div style="display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; justify-content: center">' +
        '<span style="font-size: 13px; color: #a8907f; font-weight: 700">종합</span>' +
        '<span style="font-family: \'Space Grotesk\', sans-serif; font-size: 40px; font-weight: 800; line-height: 1; color: ' + scol(S.total) + '">' + S.total + '<span style="font-size: 16px; color: #a8907f; font-weight: 600"> / 100</span></span>' +
        '<span style="font-size: 22px; letter-spacing: 2px; color: #f5c242">' + stars(S.stars) + '</span></div>' +
        '<p style="margin: 0; text-align: center; font-size: 17px; line-height: 1.5; font-weight: 800; color: #f7efe6; word-break: keep-all">' + esc(S.sum) + '</p></div>';
    }
    h.push('<div style="' + CARD + '; border-color: #f5c242; gap: 12px">' + top + '</div>');
    if (S && S.items) {
      h.push('<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px">' + S.ax.map(function (x) {
        var it = S.items[x[0]], s = it.s;
        return '<div style="background: #1d0f13; border: 1px solid #4a2228; border-radius: 12px; padding: 12px; display: flex; flex-direction: column; gap: 6px; min-width: 0">' +
          '<div style="display: flex; justify-content: space-between; align-items: center; gap: 6px"><span style="font-size: 14px; font-weight: 800; color: #f7efe6; white-space: nowrap">' + x[2] + ' ' + esc(x[1]) + '</span>' +
          '<span style="font-family: \'Space Grotesk\', sans-serif; font-size: 20px; font-weight: 800; color: ' + scol(s) + '">' + (s == null ? '-' : s) + '</span></div>' +
          '<div style="height: 5px; border-radius: 999px; background: #3a1a20; overflow: hidden"><span style="display: block; height: 100%; width: ' + (s || 0) + '%; background: ' + scol(s) + '"></span></div>' +
          '<p style="margin: 0; font-size: 12.5px; line-height: 1.5; color: #cdb8a8; word-break: keep-all; overflow-wrap: anywhere">' + esc(s == null ? '자료 없음' : it.why) + '</p></div>';
      }).join('') + '</div>');
    }
    h.push('<details id="diag-more" style="background: #170c10; border: 1px solid #4d2229; border-radius: 14px; padding: 0 14px">' +
      '<summary style="cursor: pointer; list-style: none; min-height: 50px; display: flex; align-items: center; justify-content: space-between; font-size: 15px; font-weight: 800; color: #f5c242">자세히 보기 (재무표·PER·PBR·차트·공시·수급)<span aria-hidden="true">▾</span></summary>' +
      '<div style="display: flex; flex-direction: column; gap: 12px; padding-bottom: 14px">' + detail(d) + '</div></details>');
    h.push('<a href="#consult" id="diag-consult" style="display: flex; align-items: center; justify-content: center; text-align: center; min-height: 60px; padding: 10px 18px; border-radius: 14px; background: linear-gradient(180deg,#ffe08a,#e0a420); color: #120a0f; text-decoration: none; font-weight: 900; font-size: 18px; box-shadow: 0 0 24px rgba(245,194,66,.45); word-break: keep-all">더 자세한 매수·매도 타점은 종목 상담 신청</a>');
    h.push('<div style="text-align: center; font-size: 13px; color: #cdb8a8; margin-top: -4px">내 종목에 공시 · 이슈 뜨면 문자로 바로 알림</div>');   // 12/24 사장님: 금쪽만
    h.push('<p style="margin: 0; font-size: 12px; line-height: 1.7; color: #a8907f">기준: ' + esc(d.asof) + ' 정규장 종가 · 매일 장 마감 뒤 자동 갱신 · ' + esc(d.src || '') + '<br>점수는 공개된 숫자를 정해진 기준으로 계산한 참고용이며 매수·매도 추천이 아닙니다. 투자 판단과 책임은 본인에게 있습니다.</p>');
    out(h.join(''));
    var a = BOX.querySelector('#diag-consult');
    if (a) a.addEventListener('click', function (e) { e.preventDefault(); consult(d.n); });
  }
  function consult(name) {
    var app = window.WG_APP; if (!app) { location.hash = '#consult'; return; }
    var f = app.flow('consult');
    f.msgs = (f.msgs || []).concat([{ who: 'me', text: name }, { who: 'bot', text: name + ' 맞으세요?' }]);
    f.mode = 'hconfirm'; f.hold = name;
    try { history.pushState({ p: 'consult' }, '', '#consult'); } catch (_) {}
    app.setState(Object.assign({ page: 'consult' }, f));
    try { window.scrollTo(0, 0); } catch (_) {}
  }
  function attach() {
    var m = document.getElementById('diag-mount'); if (!m) return;
    if (!BOX) BOX = make();
    if (BOX.parentNode !== m) m.appendChild(BOX);
    loadIdx();
  }
  window.WG_DIAG = {
    open: function (r) {   // 관리종목 목록 → 셀프 진단 바로 보기
      var app = window.WG_APP; if (!app) return;
      try { history.pushState({ p: 'diag' }, '', '#diag'); } catch (_) {}
      app.openPage('diag');
      setTimeout(function () { attach(); if (BOX) loadIdx().then(function () { choose(r); }); }, 30);
    },
    hook: function (app) {
      var r = app.__render;
      app.__render = function () { r.apply(app, arguments); try { attach(); } catch (_) {} };
      attach();
    }
  };
})();
