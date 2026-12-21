class Component extends DCLogic {
  get DATA() { return window.WG_DATA || {}; }
  constructor(p){ super(p); this.state = { page: 'home', sel: { style: [], sec: [] }, draft: '', msgs: null, mode: 'menu', menu: '', hold: '', tab: '전체', c: { buy:'10000', sell:'10500', qty:'100', fee:'0.015', a1:'12000', aq1:'50', a2:'9000', aq2:'50', tb:'10000', tq:'100', mg:'300', mc:'3000' } }; }
  schedVals() {
    const TAGC = { '상장·공모': '#e8c15c', '실적': '#7fd1a8', '해외': '#8fb4ff', '공시·이벤트': '#f0a3c4' };
    const D = (this.DATA.schedule || []);
    const tab = this.state.tab;
    const tabs = ['전체', '상장·공모', '실적', '해외', '공시·이벤트'].map((l) => ({
      label: l,
      pick: () => this.setState({ tab: l }),
      style: 'min-height: 44px; padding: 0 16px; border-radius: 999px; font-size: 14px; font-weight: 700; cursor: pointer; font-family: inherit; ' + (l === tab ? 'background: #e8c15c; color: #081226; border: 1px solid #e8c15c' : 'background: transparent; color: #c8d2e4; border: 1px solid #2c4472')
    }));
    const days = D.map((d, i) => {
      const items = (d.holiday ? [{ tag: '휴장', text: d.holiday, tagStyle: 'align-self: flex-start; font-size: 12px; font-weight: 700; color: #b8bfcc' }] : []).concat(d.items.filter((x) => tab === '전체' || x[0] === tab).map((x) => ({ tag: x[0], text: x[1], tagStyle: 'align-self: flex-start; font-size: 12px; font-weight: 700; color: ' + TAGC[x[0]] })));
      return { name: d.name, date: d.date, items: items, empty: items.length === 0,
        boxStyle: (d.holiday ? 'background: #2b3038; color: #b8bfcc; border: 1px solid ' + (i === 0 ? '#e8c15c' : '#3b414c') : 'background: #102142; border: 1px solid ' + (i === 0 ? '#e8c15c' : '#243a66')) + '; border-radius: 14px; padding: 18px; display: flex; flex-direction: column; gap: 10px; min-height: 180px' };
    });
    return { tabs: tabs, days: days };
  }
  flow(kind) {
    const bot = (t) => ({ who: 'bot', text: t });
    if (kind === 'consult') return { msgs: [bot('💬 종목 상담 신청이에요.\n종목진단과 매수·매도 타점을 알려 드려요.'), bot(this.ASK_HOLD())], mode: 'holding', menu: 'consult', hold: '', draft: '', sel: { style: [], sec: [] } };
    return { msgs: [bot('🚀 매일 10% 이상 급등주 무료방 신청이에요.'), bot(this.STYLE_P)], mode: 'style', menu: 'interest', hold: '', draft: '', sel: { style: [], sec: [] } };
  }
  ASK_HOLD() { return '갖고 계신 종목을 보내주세요.\n(예: 삼성전자 5만원 10주)\n가격·수량은 안 쓰셔도 돼요.\n없으시면 \'건너뛰기\'를 눌러주세요.'; }
  get STYLE_P() { return '좋아하는 투자 스타일을 골라주세요.\n여러 개 골라도 돼요.\n다 고르면 \'다 골랐어요\'를 눌러주세요.'; }
  get SEC_P() { return '관심 있는 분야도 골라주세요.\n여러 개 골라도 돼요.\n없으면 \'선택하지 않고 넘어가기\'를 눌러주세요.'; }
  chipVals(mode, me, bot) {
    const STYLES = ['단기 스윙', '저평가 우량주', '단타·스캘핑', '종가 베팅', '장기 투자'];
    const SECS = ['반도체', '원전', '신재생', 'ESS·2차전지', '바이오', '기타'];
    const ON = 'min-height: 46px; padding: 0 18px; border-radius: 999px; border: 1px solid #e8c15c; background: #e8c15c; color: #081226; font-size: 15px; font-weight: 700; cursor: pointer; font-family: inherit';
    const OFF = 'min-height: 46px; padding: 0 18px; border-radius: 999px; border: 1px solid #2c4472; background: transparent; color: #c8d2e4; font-size: 15px; font-weight: 700; cursor: pointer; font-family: inherit';
    const GO = 'min-height: 46px; padding: 0 20px; border-radius: 999px; border: 1px solid #e8c15c; background: transparent; color: #f0d48a; font-size: 15px; font-weight: 700; cursor: pointer; font-family: inherit';
    const sel = this.state.sel || { style: [], sec: [] };
    const toggle = (g, o) => () => { const cur = (sel[g] || []).slice(); const i = cur.indexOf(o); if (i >= 0) cur.splice(i, 1); else cur.push(o); this.setState({ sel: Object.assign({}, sel, { [g]: cur }) }); };
    const toConsent = (picked) => this.push((picked ? [me(picked)] : []).concat([bot(this.consentText('🚀 구독자 전용 급등주 신청을 위해 아래 안내를 확인해 주세요.'))]), 'consent');
    if (mode === 'style') {
      const out = STYLES.map((o) => ({ label: (sel.style.indexOf(o) >= 0 ? '✔ ' : '') + o, pick: toggle('style', o), style: sel.style.indexOf(o) >= 0 ? ON : OFF }));
      out.push({ label: '잘 모르겠어요', style: OFF, pick: () => this.push([me('잘 모르겠어요'), bot(this.SEC_P)], 'sec') });
      out.push({ label: '다 골랐어요 →', style: GO, pick: () => {
        if (!sel.style.length) { this.push([bot('하나 이상 골라주세요.')], 'style'); return; }
        this.push([me(sel.style.join(', ')), bot(this.SEC_P)], 'sec');
      } });
      return out;
    }
    if (mode === 'sec') {
      const out = SECS.map((o) => o === '기타'
        ? { label: '기타(직접 적기)', style: OFF, pick: () => this.push([me('기타'), bot('관심 분야를 편하게 적어주세요. (예: 로봇, 방산)')], 'sec_other') }
        : { label: (sel.sec.indexOf(o) >= 0 ? '✔ ' : '') + o, pick: toggle('sec', o), style: sel.sec.indexOf(o) >= 0 ? ON : OFF });
      out.push({ label: '다 골랐어요 →', style: GO, pick: () => {
        if (!sel.sec.length) { this.push([bot('하나 이상 골라주세요. 마땅한 분야가 없으시면 \'선택하지 않고 넘어가기\'를 눌러주세요.')], 'sec'); return; }
        toConsent(sel.sec.join(', '));
      } });
      out.push({ label: '선택하지 않고 넘어가기', style: OFF, pick: () => toConsent('선택하지 않고 넘어가기') });
      return out;
    }
    if (mode === 'sec_other') return [{ label: '건너뛰기', style: OFF, pick: () => toConsent('건너뛰기') }];
    return null;
  }
  noteVals() {
    const N = this.DATA.note || {}, cards = N.cards || [], out = {};
    out.noteFlow = cards.filter((c) => c.v && c.v2); out.noteQuotes = N.quotes || []; out.noteGroups = N.groups || [];
    out.noteThemes = (N.tcards || []).filter((t) => t.name); out.noteHasThemes = out.noteThemes.length > 0;
    out.noteSummary = N.summary || ''; out.noteStamp = N.stamp || ''; out.noteEvery = N.phase === 'intra' ? '장중 10분마다 갱신' : '장 전·장중 10분마다 갱신';
    out.noteDate = N.date || ''; out.noteSched = N.sched || []; out.noteHasSched = out.noteSched.length > 0; out.noteSrc = N.src || '자료: 한국투자증권·한국거래소';
    out.schedSrc = this.DATA.schedSrc || 'KIND·DART·38커뮤니케이션'; out.disclaimer = this.DATA.disclaimer || '';
    return out;
  }
  proofVals() {
    const D = (this.DATA.proof || []);
    let n = 0, ten = 0, best = -1, bestName = '', bestUL = false;
    const days = D.map((d) => {
      const items = d[1].map((x) => {
        const v = +x[2]; n++; if (v >= 10) ten++; if (v > best) { best = v; bestName = x[0]; bestUL = !!x[3]; }
        return { name: x[0], when: x[1], pct: '+' + v.toFixed(1) + '%', ul: !!x[3] };
      });
      return { date: d[0], items: items, summary: items.length + '종목 수익 도달' };
    });
    return { proofDays: days, proofCount: n, proofTen: ten, proofBest: n ? '+' + best.toFixed(1) + '%' : '—', proofBestUL: n && bestUL, proofBestName: bestName };
  }
  openPage(id) {
    const ok = ['home', 'market', 'note', 'schedule', 'calc', 'proof', 'service', 'live', 'apply', 'consult'];
    if (ok.indexOf(id) < 0) id = 'home';
    const extra = (id === 'apply' || id === 'consult') ? this.flow(id) : {};
    this.setState(Object.assign({ page: id }, extra));
    try { window.scrollTo(0, 0); } catch (_) {}
  }
  componentDidMount() { this.hookHistory(); }
  hookHistory() {
    if (this._hooked) return; this._hooked = true;
    try {
      const h = (location.hash || '').slice(1);
      if (h && h !== 'home') { history.replaceState({ p: 'home' }, '', location.pathname + location.search); history.pushState({ p: h }, '', '#' + h); this.openPage(h); }
      else history.replaceState({ p: 'home' }, '', location.pathname + location.search);
      window.addEventListener('popstate', (ev) => { const p = (ev.state && ev.state.p) || (location.hash || '').slice(1) || 'home'; this.openPage(p); });
    } catch (_) {}
  }
  marketVals() {
    const M = this.DATA.market || {};
    const live = (M.live || []).map((b) => ({ t: b.t, head: b.head, why: b.why || '' }));
    return { mkCards: (M.cards || []).map((m) => ({ title: m.title, time: m.time, body: m.body, url: m.url || '', urlText: m.urlText || '영상 보기' })),
             mkLive: live.length ? live : [{ t: '', head: '오늘은 큰 급변이 없었어요', why: '' }] };
  }
  navVals() {
    if (!this._hooked) { try { setTimeout(() => this.hookHistory(), 0); } catch (_) {} }
    const NAMES = { market: '가장 빠른 시황', note: '오늘 장 한눈에', schedule: '증시 일정', calc: '수익률 계산기', proof: '수익 인증', service: '무료로 드리는 것', live: '유튜브', apply: '무료방 신청', consult: '종목 상담 신청' };
    const page = this.state.page;
    const go = (id) => (e) => {
      if (e && e.preventDefault) e.preventDefault();
      this.openPage(id);
      try {
        if (id === 'home') history.pushState({ p: 'home' }, '', location.pathname + location.search);
        else history.pushState({ p: id }, '', '#' + id);
      } catch (_) {}
    };
    const out = { isHome: page === 'home', notHome: page !== 'home', pageName: NAMES[page] || '', go_home: go('home') };
    Object.keys(NAMES).forEach((k) => { out['go_' + k] = go(k); out['show_' + k] = page === k; });
    const consult = page === 'consult';
    out.showChat = page === 'apply' || consult;
    out.applyKicker = consult ? 'CONSULT' : 'JOIN';
    out.applyTitle = consult ? '종목 상담 신청' : '무료방 신청';
    out.applySub = consult ? '갖고 계신 종목을 남겨주시면 종목진단과 매수·매도 타점을 알려 드려요.' : '여기서 바로 신청하실 수 있어요.';
    return out;
  }
  calcVals() {
    const c = this.state.c, n = (k) => parseFloat(c[k]) || 0;
    const won = (x) => (x < 0 ? '-' : '') + Math.round(Math.abs(x)).toLocaleString('ko-KR') + '원';
    const pct = (x) => (x > 0 ? '+' : '') + x.toFixed(2) + '%';
    const out = {};
    Object.keys(c).forEach((k) => { out['v_' + k] = c[k]; out['on_' + k] = (e) => this.setState({ c: Object.assign({}, this.state.c, { [k]: e.target.value }) }); });
    const buyAmt = n('buy') * n('qty'), sellAmt = n('sell') * n('qty');
    const cost = (buyAmt + sellAmt) * n('fee') / 100 + sellAmt * 0.002;
    const profit = sellAmt - buyAmt - cost;
    const r = buyAmt ? profit / buyAmt * 100 : 0;
    out.r1 = buyAmt ? pct(r) : '—'; out.r1_c = r >= 0 ? '#ff6b6b' : '#6ea8ff';
    out.r1won = buyAmt ? won(profit) : '—'; out.r1cost = buyAmt ? won(cost) : '—';
    const tq = n('aq1') + n('aq2'), tw = n('a1') * n('aq1') + n('a2') * n('aq2');
    out.r2 = tq ? won(tw / tq) : '—'; out.r2q = tq ? tq.toLocaleString('ko-KR') + '주' : '—'; out.r2won = tq ? won(tw) : '—';
    const tb = n('tb');
    out.r3tp = tb ? won(tb * 1.02) : '—'; out.r3sl = tb ? won(tb * 0.975) : '—';
    out.r3won = tb ? won(tb * 0.02 * Math.floor(n('tq') / 2)) : '—';
    const mm = n('mc') ? n('mg') / n('mc') * 100 : 0;
    out.r4m = n('mc') ? pct(mm) : '—'; out.r4d = n('mc') ? pct((Math.pow(1 + mm / 100, 1 / 21) - 1) * 100) : '—';
    return out;
  }
  start() {
    return [
      { who: 'bot', text: '주식으로 월급벌자입니다.\n국내에서 가장 빠른 시황을 매일 아침 보내드려요.' },
      { who: 'bot', text: '원하시는 항목을 골라주세요.\n아래 버튼을 누르시면 돼요.' }
    ];
  }
  push(list, mode, extra) {
    const msgs = (this.state.msgs || this.start()).concat(list);
    this.setState(Object.assign({ msgs: msgs, mode: mode, draft: '' }, extra || {}));
  }
  consentText(top) {
    return top + '\n\n🔐 사칭·광고 계정을 막기 위해,\n번호가 확인된 분께만 보내드리고 있어요.\n\nℹ️ 이용 안내\n· 사칭·허위 광고를 하지 않습니다.\n· 제공 정보는 투자 참고용이며, 최종 판단과 책임은 본인에게 있습니다.\n· 아래 버튼을 누르시면 안내를 위한 휴대폰 번호 수집·이용에 동의하신 것으로 봅니다. (스카이언더원)\n\n🔒 안심하세요\n입력하신 연락처는 안내 연락에만, 동의하신 범위 안에서만 사용돼요.\n안전하게 보관되며, 원하시면 언제든 삭제를 요청하실 수 있어요.\n무분별한 스팸 전화나 문자는 보내지 않습니다.';
  }
  renderVals() {
    const me = (t) => ({ who: 'me', text: t }), bot = (t) => ({ who: 'bot', text: t });
    const MENU_I = '🚀 매일 10% 이상 급등주 받아보기', MENU_C = '💬 종목 상담 신청(종목진단/매수매도 타점 공유)';
    const ASK_HOLD = this.ASK_HOLD();
    const GUARD = '\n\n정보만 빼 가는 타 업체 계정이 많아서, 번호 확인된 분만 입장하실 수 있어요.\n※ 방 안 정보의 무단 유출은 금지돼요.';
    const mode = this.state.mode;
    const home = { label: '🏠 처음으로', pick: () => this.setState(this.flow(this.state.page)) };
    let choices = [];
    if (mode === 'menu') choices = [
      { label: MENU_I, pick: () => this.push([me(MENU_I), bot(this.consentText('🚀 구독자 전용 급등주 신청을 위해 아래 안내를 확인해 주세요.'))], 'consent', { menu: 'interest' }) },
      { label: MENU_C, pick: () => this.push([me(MENU_C), bot(ASK_HOLD)], 'holding', { menu: 'consult' }) }
    ];
    if (mode === 'holding') choices = [
      { label: '건너뛰기', pick: () => this.push([me('건너뛰기'), bot(this.consentText('💬 종목 상담 신청을 위해 아래 안내를 확인해 주세요.'))], 'consent', { hold: '' }) }
    ];
    if (mode === 'hconfirm') choices = [
      { label: '✅ 맞아요', pick: () => this.push([me('✅ 맞아요'), bot(this.consentText('💬 입력하신 ' + this.state.hold + ' 상담 신청을 위해 아래 안내를 확인해 주세요.'))], 'consent') },
      { label: '✏️ 다시 입력', pick: () => this.push([me('✏️ 다시 입력'), bot(ASK_HOLD)], 'holding') }
    ];
    if (mode === 'consent') choices = [
      { label: '✅ 네, 안내받을게요', pick: () => this.push([me('✅ 네, 안내받을게요'), bot((this.state.menu === 'consult' ? '💬 상담 문자 받으실 휴대폰 번호를 입력해 주세요.' : '급등주 받으실 휴대폰 번호를 입력해 주세요.') + '\n(예: 010-1234-5678)' + GUARD)], 'phone') },
      { label: '다음에 할게요', pick: () => this.push([me('다음에 할게요'), bot('괜찮아요! 편하실 때 언제든 다시 신청하실 수 있어요.')], 'end') }
    ];
    if (mode === 'end') choices = [home];
    const chips = this.chipVals(mode, me, bot);
    if (chips) choices = chips;
    const BTN = 'min-height: 46px; padding: 0 18px; border-radius: 999px; border: 1px solid #e8c15c; background: transparent; color: #f0d48a; font-size: 15px; font-weight: 700; cursor: pointer; font-family: inherit';
    choices = choices.map((c) => Object.assign({ style: BTN }, c));
    const shaped = (this.state.msgs || this.start()).map((m) => ({
      text: m.text,
      rowStyle: m.who === 'bot' ? 'display: flex; justify-content: flex-start' : 'display: flex; justify-content: flex-end',
      bubbleStyle: m.who === 'bot'
        ? 'max-width: 85%; background: #1a2f57; color: #f2f2f5; padding: 12px 16px; border-radius: 4px 16px 16px 16px; font-size: 15px; line-height: 1.6; white-space: pre-line'
        : 'max-width: 85%; background: #e8c15c; color: #081226; padding: 12px 16px; border-radius: 16px 4px 16px 16px; font-size: 15px; line-height: 1.6; font-weight: 500; white-space: pre-line'
    }));
    const inputMode = mode === 'holding' || mode === 'phone' || mode === 'sec_other';
    return Object.assign(this.calcVals(), this.schedVals(), this.navVals(), this.proofVals(), this.marketVals(), this.noteVals(), {
      msgs: shaped,
      choices: choices,
      showChoices: choices.length > 0,
      showInput: inputMode,
      inputType: mode === 'phone' ? 'tel' : 'text',
      placeholder: mode === 'phone' ? '010-1234-5678' : (mode === 'sec_other' ? '예: 로봇, 방산' : '예: 삼성전자 5만원 10주'),
      draft: this.state.draft,
      type: (e) => this.setState({ draft: e.target.value }),
      send: (e) => {
        e.preventDefault();
        const _in = e && e.target && e.target.querySelector ? e.target.querySelector('input') : null; const v = ((_in && _in.value) || '').trim();
        if (!v) return;
        if (mode === 'holding') this.push([me(v), bot(v + ' 맞으세요?')], 'hconfirm', { hold: v });
        else if (mode === 'sec_other') this.push([me(v), bot(this.consentText('🚀 구독자 전용 급등주 신청을 위해 아래 안내를 확인해 주세요.'))], 'consent', { secOther: v });
        else if (mode === 'phone') {
          const d = v.replace(/[^0-9]/g, '');
          if (!/^01[0-9]{8,9}$/.test(d)) { this.push([me(v), bot('번호를 다시 확인해 주세요.\n(예: 010-1234-5678)')], 'phone'); return; }
          const st = this.state, sel = st.sel || { style: [], sec: [] };
          const lead = { menu: st.menu === 'consult' ? 'consult' : 'interest', styles: sel.style || [], sectors: (sel.sec || []).concat(st.secOther ? ['기타: ' + st.secOther] : []), hold: st.hold || '', phone: d };
          this.push([me(v)], 'wait');
          window.WG_SUBMIT(lead).then(() => {
            this.push([bot('📱 번호를 받았어요.'), bot('✅ 신청 완료됐어요!'), bot('⚠️ 구독자 전용 정보예요. 방 안의 정보를 외부에 무단으로 유출·재배포하는 것을 금지하며, 무단 유출 시 법적 책임을 물을 수 있습니다.')], 'end');
          }).catch((err) => {
            this.push([bot((err && err.wgMsg) || '잠시 연결이 원활하지 않아요. 번호를 한 번 더 보내주세요.\n(계속 안 되면 아래 문자로 신청해 주세요)')], 'phone');
          });
        }
      }
    });
  }
}

// ── 데이터 불러오기 → 그리기 ──
(function () {
  function go() { window.WG_APP = window.DCMount(Component, document.getElementById('root'), document.getElementById('dc')); }
  fetch('data.json?t=' + Math.floor(Date.now() / 600000), { cache: 'no-store' }).then(function (r) { return r.json(); })
    .then(function (d) { window.WG_DATA = d; go(); }).catch(function () { window.WG_DATA = {}; go(); });
})();
