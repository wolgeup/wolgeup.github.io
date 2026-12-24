/* 주식으로 노후준비 홈페이지 — 금쪽 홈페이지 틀 그대로(dc_runtime · 화면 이름 #free #sms #diag #calc #consult · 채팅 흐름)
   12/24 사장님: 가벼운 버전 — 홈 ① 무료방(텔레그램 바로 입장 t.me/nohu_stock · 문자로 받을게요) ② 내 종목 셀프 진단 ③ 상황별 수익률 계산기
   · 번호는 두 군데서만: '문자로 받을게요'(menu interest · hold '문자로 종목받기') / 진단 결과 '이 종목 자세한 상담 받기'(menu consult)
   · 홈에 상담 버튼 따로 X */
class Component extends DCLogic {
  get DATA() { return window.WG_DATA || {}; }
  constructor(p){ super(p); this.state = { page: 'home', sms_v: '', smsBusy: false, smsErr: '', smsDone: false, sel: { style: [], sec: [] }, draft: '', msgs: null, mode: 'menu', menu: '', hold: '', avg: '', situ: '', c: { avg:'50000', qty:'100', cur:'47000', tgt:'55000', add:'45000', aq:'100', stop:'44000' } }; }
  flow(kind) {
    const bot = (t) => ({ who: 'bot', text: t });
    if (kind === 'consult') return { msgs: [bot('💬 이 종목 자세한 상담 신청이에요.\n종목진단과 매수·매도 타점을 알려 드려요.'), bot(this.ASK_HOLD())], mode: 'holding', menu: 'consult', hold: '', avg: '', situ: '', draft: '', sel: { style: [], sec: [] } };
    // 문자로 받을게요 — 번호만(스타일·분야 고르기 없음) · 동의 → 번호 → 끝
    return { msgs: [bot('💬 문자로 종목받기 신청이에요.\n텔레그램이 어려우셔도 괜찮아요.\n연락처만 남겨 주시면 끝이에요.'), bot(this.smsConsent())], mode: 'consent', menu: 'interest', hold: '문자로 종목받기', avg: '', situ: '', draft: '', sel: { style: [], sec: [] } };
  }
  ASK_HOLD() { return '상담받고 싶은 종목명을 보내주세요.\n(예: 삼성전자)'; }
  ASK_AVG(n) { return n + ' 평단가(산 가격)를 알려주세요.\n(예: 55000원)\n모르시면 \'건너뛰기\'를 눌러주세요.'; }
  ASK_SITU() { return '보유 상황도 알려주시면 더 정확하게 봐 드려요.\n아래에서 고르시거나 직접 적어 주세요.\n(예: 100주, -20% 손실 중)\n없으시면 \'건너뛰기\'를 눌러주세요.'; }
  consultConsent() { return this.consentText('💬 ' + (this.state.hold ? '입력하신 ' + this.state.hold + ' ' : '') + '상담 신청을 위해 아래 안내를 확인해 주세요.'); }
  smsConsent() { return this.consentText('📱 문자로 종목받기 신청을 위해 아래 안내를 확인해 주세요.'); }
  chipVals(mode, me, bot) {
    const SITU = ['수익 중', '-10% 안쪽 손실', '-10~-30% 손실', '-30% 넘게 손실', '아직 안 샀어요(매수 고민)'];
    const OFF = 'min-height: 46px; padding: 0 18px; border-radius: 999px; border: 1px solid #2c4590; background: transparent; color: #dde4f7; font-size: 15px; font-weight: 700; cursor: pointer; font-family: inherit';
    if (mode === 'avg') return [{ label: '건너뛰기', style: OFF, pick: () => this.push([me('건너뛰기'), bot(this.ASK_SITU())], 'situ', { avg: '' }) }];
    if (mode === 'situ') {
      const out = SITU.map((o) => ({ label: o, style: OFF, pick: () => { this.state.situ = o; this.push([me(o), bot(this.consultConsent())], 'consent', { situ: o }); } }));
      out.push({ label: '건너뛰기', style: OFF, pick: () => { this.state.situ = ''; this.push([me('건너뛰기'), bot(this.consultConsent())], 'consent', { situ: '' }); } });
      return out;
    }
    return null;
  }
  openPage(id) {
    const ok = ['home', 'free', 'sms', 'diag', 'calc', 'consult'];
    if (ok.indexOf(id) < 0) id = 'home';
    const extra = (id === 'sms' || id === 'consult') ? this.flow(id) : {};
    this.setState(Object.assign({ page: id }, extra));
    try { window.scrollTo(0, 0); } catch (_) {}
  }
  componentDidMount() { this.hookHistory(); }
  hookHistory() {
    if (this._hooked) return; this._hooked = true;
    try {
      let h = (location.hash || '').slice(1);
      const _q = location.search || ''; const _f = (/[?&]from=([A-Za-z0-9_-]{1,64})/.exec(_q) || [])[1] || ''; const _yt = /(^|_)(yt|long|short|shorts|profile|cmt|pin|desc)(_|$)/.test(_f) || /youtube\.com|youtu\.be/.test(document.referrer || ''); if (_yt && (['free', 'apply', 'consult', 'sms', 'join'].indexOf(h) >= 0 || /[?&]go=apply/.test(_q))) h = '';   // ★12/24 사장님: 유튜브 링크 = 홈 첫 화면 먼저
      if (h && h !== 'home') { history.replaceState({ p: 'home' }, '', location.pathname + location.search); history.pushState({ p: h }, '', '#' + h); this.openPage(h); }
      else history.replaceState({ p: 'home' }, '', location.pathname + location.search);
      window.addEventListener('popstate', (ev) => { const p = (ev.state && ev.state.p) || (location.hash || '').slice(1) || 'home'; this.openPage(p); });
    } catch (_) {}
  }
  navVals() {
    if (!this._hooked) { try { setTimeout(() => this.hookHistory(), 0); } catch (_) {} }
    const NAMES = { free: '무료방 들어가기', sms: '문자로 받을게요', diag: '내 종목 셀프 진단', calc: '상황별 수익률 계산기', consult: '이 종목 자세한 상담' };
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
    out.showChat = page === 'sms' || consult;
    out.isConsult = consult;
    out.applyKicker = consult ? 'CONSULT' : 'SMS';
    out.applyTitle = consult ? '이 종목 자세한 상담' : '문자로 받을게요';
    out.applySub = consult ? '종목명·평단가·보유 상황을 남겨주시면 종목진단과 매수·매도 타점을 알려 드려요.' : '텔레그램이 어려우신 분은 연락처만 남겨 주세요.\n담당 직원이 확인하고 문자로 연락드려요.';
    out.disclaimer = this.DATA.disclaimer || '';
    return out;
  }
  smsVals() {
    // ★12/24 사장님: 무료방 화면 ① 텔레그램 바로 밑 = 문자 받을 번호 칸 바로 보이게(다음 화면 X) · 저장은 '문자로 받을게요'와 똑같이(menu interest · hold '문자로 종목받기')
    const st = this.state;
    return {
      sms_v: st.sms_v, smsBusy: !!st.smsBusy, smsErr: st.smsErr || '', smsDone: !!st.smsDone, smsFormOn: !st.smsDone,
      sms_in: (e) => this.setState({ sms_v: e.target.value, smsErr: '' }),
      sms_send: (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (this.state.smsBusy) return;
        const _in = e && e.target && e.target.querySelector ? e.target.querySelector('input') : null;
        const v = ((_in && _in.value) || this.state.sms_v || '').trim();
        const d = v.replace(/[^0-9]/g, '');
        if (!/^01[0-9]{8,9}$/.test(d)) { this.setState({ smsErr: '번호를 다시 확인해 주세요.\n휴대폰 번호 10~11자리를 숫자로 써 주세요.' }); return; }
        const lead = { menu: 'interest', styles: [], sectors: [], hold: '문자로 종목받기', phone: d };
        this.setState({ smsBusy: true, smsErr: '' });
        window.WG_SUBMIT(lead).then(() => { this.setState({ smsBusy: false, smsDone: true, sms_v: '' }); })
          .catch((err) => { this.setState({ smsBusy: false, smsErr: (err && err.wgMsg) || '잠시 연결이 원활하지 않아요. 번호를 한 번 더 보내주세요.\n(계속 안 되면 잠시 뒤 다시 시도해 주세요)' }); });
      }
    };
  }
  calcVals() {
    // 상황별 수익률 계산기 — 금쪽 그대로 ① 지금 ② 목표가 ③ 물타기 ④ 손절가 (수수료 0.015% 사고팔 때 · 매도 세금 0.20%)
    const c = this.state.c, n = (k) => parseFloat(c[k]) || 0;
    const won = (x) => (x > 0 ? '+' : x < 0 ? '-' : '') + Math.round(Math.abs(x)).toLocaleString('ko-KR') + '원';
    const wonP = (x) => Math.round(x).toLocaleString('ko-KR') + '원';
    const pct = (x) => (x > 0 ? '+' : '') + x.toFixed(2) + '%';
    const col = (x) => x > 0 ? '#ff6b6b' : x < 0 ? '#6ea8ff' : '#f2f5ff';
    const FEE = 0.00015, TAX = 0.002;
    const out = {};
    Object.keys(c).forEach((k) => { out['v_' + k] = c[k]; out['on_' + k] = (e) => this.setState({ c: Object.assign({}, this.state.c, { [k]: e.target.value }) }); });
    const pl = (avg, q, px) => { const b = avg * q, s = px * q; const p = s - b - b * FEE - s * (FEE + TAX); return [b ? p / (b + b * FEE) * 100 : 0, p]; };
    const avg = n('avg'), q = n('qty'), cur = n('cur'), tgt = n('tgt'), add = n('add'), aq = n('aq'), stop = n('stop');
    const ok = avg > 0 && q > 0;
    const set = (k, px) => { if (!ok || !(px > 0)) { out[k + '_r'] = '—'; out[k + '_w'] = '—'; out[k + '_rc'] = '#f2f5ff'; return; } const [r, w] = pl(avg, q, px); out[k + '_r'] = pct(r); out[k + '_w'] = won(w); out[k + '_rc'] = col(r); };
    set('k', cur); set('t', tgt); set('s', stop);
    out.k_be = ok && cur > 0 ? (cur > avg ? '이미 평단 위' : cur === avg ? '평단과 같음' : pct((avg / cur - 1) * 100) + ' 오르면 본전') : '—';
    out.t_up = cur > 0 && tgt > 0 ? pct((tgt / cur - 1) * 100) : '—';
    out.s_dn = cur > 0 && stop > 0 ? pct((stop / cur - 1) * 100) : '—';
    const mq = q + aq, mamt = avg * q + add * aq, mavg = mq ? mamt / mq : 0;
    out.m_avg = ok && aq > 0 && add > 0 ? wonP(mavg) : '—'; out.m_q = ok && aq > 0 ? mq.toLocaleString('ko-KR') + '주' : '—'; out.m_amt = ok && aq > 0 && add > 0 ? wonP(mamt) : '—';
    if (ok && aq > 0 && add > 0 && cur > 0) { const [r] = pl(mavg, mq, cur); out.m_r = pct(r); out.m_rc = col(r); out.m_be = cur > mavg ? '이미 새 평단 위' : Math.abs(cur - mavg) < 0.5 ? '새 평단과 같음' : pct((mavg / cur - 1) * 100) + ' 오르면 본전'; }
    else { out.m_r = '—'; out.m_rc = '#f2f5ff'; out.m_be = '—'; }
    return out;
  }
  start() {
    return [
      { who: 'bot', text: '주식으로 노후준비입니다.\n오늘도 성공하는 투자를 응원합니다.' }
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
    const ASK_HOLD = this.ASK_HOLD();
    const GUARD_S = '\n\n정보만 빼 가는 타 업체 계정이 많아서, 번호가 확인된 분께만 문자로 보내드려요.\n※ 받으신 정보의 무단 유출은 금지돼요.';
    const GUARD_C = '\n\n정보만 빼 가는 타 업체 계정이 많아서, 번호가 확인된 분께만 상담 문자를 보내드려요.\n' + (this.state.hold ? '입력하신 종목(' + this.state.hold + ')을 확인해서 연락드릴게요.' : '상담받고 싶은 종목은 문자로 편하게 알려 주세요.');
    const PH_EX = '\n(숫자만 쓰셔도 돼요)';
    const mode = this.state.mode;
    const home = { label: '🏠 처음으로', pick: () => this.setState(this.flow(this.state.page)) };
    let choices = [];
    if (mode === 'hconfirm') choices = [
      { label: '✅ 맞아요', pick: () => this.push([me('✅ 맞아요'), bot(this.ASK_AVG(this.state.hold))], 'avg') },
      { label: '✏️ 다시 입력', pick: () => this.push([me('✏️ 다시 입력'), bot(ASK_HOLD)], 'holding') }
    ];
    if (mode === 'consent') choices = [
      { label: '✅ 네, 안내받을게요', pick: () => this.push([me('✅ 네, 안내받을게요'), bot((this.state.menu === 'consult' ? '💬 상담 문자 받으실 휴대폰 번호를 입력해 주세요.' : '📱 문자 받으실 휴대폰 번호를 입력해 주세요.') + PH_EX + (this.state.menu === 'consult' ? GUARD_C : GUARD_S))], 'phone') },
      { label: '다음에 할게요', pick: () => this.push([me('다음에 할게요'), bot('괜찮아요! 편하실 때 언제든 다시 신청하실 수 있어요.')], 'end') }
    ];
    if (mode === 'end') choices = [home];
    const chips = this.chipVals(mode, me, bot);
    if (chips) choices = chips;
    const BTN = 'min-height: 46px; padding: 0 18px; border-radius: 999px; border: 1px solid #ffd43b; background: transparent; color: #ffe066; font-size: 15px; font-weight: 700; cursor: pointer; font-family: inherit';
    choices = choices.map((c) => Object.assign({ style: BTN }, c));
    const shaped = (this.state.msgs || this.start()).map((m) => ({
      text: m.text,
      rowStyle: m.who === 'bot' ? 'display: flex; justify-content: flex-start' : 'display: flex; justify-content: flex-end',
      bubbleStyle: m.who === 'bot'
        ? 'max-width: 85%; background: #1a2c66; color: #f2f5ff; padding: 12px 16px; border-radius: 4px 16px 16px 16px; font-size: 15px; line-height: 1.6; white-space: pre-line'
        : 'max-width: 85%; background: #ffd43b; color: #0a1030; padding: 12px 16px; border-radius: 16px 4px 16px 16px; font-size: 15px; line-height: 1.6; font-weight: 500; white-space: pre-line'
    }));
    const inputMode = mode === 'holding' || mode === 'avg' || mode === 'situ' || mode === 'phone';
    const PH = { phone: '휴대폰 번호 입력', holding: '예: 삼성전자', avg: '예: 55000원', situ: '예: 100주, -20% 손실 중' };
    return Object.assign(this.calcVals(), this.navVals(), this.smsVals(), {
      msgs: shaped,
      choices: choices,
      showChoices: choices.length > 0,
      showInput: inputMode,
      inputType: mode === 'phone' ? 'tel' : 'text',
      placeholder: PH[mode] || '',
      draft: this.state.draft,
      type: (e) => this.setState({ draft: e.target.value }),
      send: (e) => {
        e.preventDefault();
        const _in = e && e.target && e.target.querySelector ? e.target.querySelector('input') : null; const v = ((_in && _in.value) || '').trim();
        if (!v) return;
        if (mode === 'holding') this.push([me(v), bot(v + ' 맞으세요?')], 'hconfirm', { hold: v.slice(0, 30) });
        else if (mode === 'avg') this.push([me(v), bot(this.ASK_SITU())], 'situ', { avg: v.slice(0, 20) });
        else if (mode === 'situ') { this.state.situ = v.slice(0, 30); this.push([me(v), bot(this.consultConsent())], 'consent', { situ: v.slice(0, 30) }); }
        else if (mode === 'phone') {
          const d = v.replace(/[^0-9]/g, '');
          if (!/^01[0-9]{8,9}$/.test(d)) { this.push([me(v), bot('번호를 다시 확인해 주세요.\n휴대폰 번호 10~11자리를 숫자로 써 주세요.')], 'phone'); return; }
          const st = this.state;
          const isC = st.menu === 'consult';
          // 상담: hold 한 칸에 '종목 / 평단 … / 상황'(신청 기록 칸 · 80자) · 문자로 받을게요: hold = '문자로 종목받기' 글자 그대로(이사님 엑셀 신청 메뉴(내용) 칸)
          const hold = isC ? [st.hold, st.avg ? '평단 ' + st.avg : '', st.situ].filter(Boolean).join(' / ') : '문자로 종목받기';
          const lead = { menu: isC ? 'consult' : 'interest', styles: [], sectors: [], hold: hold, phone: d };
          this.push([me(v)], 'wait');
          window.WG_SUBMIT(lead).then(() => {
            if (isC) this.push([bot('📱 번호를 받았어요.'), bot('✅ 상담 신청 완료됐어요!\n' + (st.hold ? '입력하신 종목(' + st.hold + ')을 확인해서 상담 문자 보내드릴게요.' : '확인 뒤 상담 문자 보내드릴게요.')), bot('⚠️ 상담으로 받으신 정보를 외부에 무단으로 유출·재배포하는 것을 금지하며, 무단 유출 시 법적 책임을 물을 수 있습니다.')], 'end');
            else this.push([bot('📱 번호를 받았어요.'), bot('✅ 신청 완료됐어요!\n담당 직원이 확인하고 문자로 연락드릴게요.\n조금만 기다려 주세요.'), bot('⚠️ 구독자 전용 정보예요. 받으신 정보를 외부에 무단으로 유출·재배포하는 것을 금지하며, 무단 유출 시 법적 책임을 물을 수 있습니다.')], 'end');
          }).catch((err) => {
            this.push([bot((err && err.wgMsg) || '잠시 연결이 원활하지 않아요. 번호를 한 번 더 보내주세요.\n(계속 안 되면 잠시 뒤 다시 시도해 주세요)')], 'phone');
          });
        }
      }
    });
  }
}

// ── 데이터 불러오기 → 그리기 (data.json = 고지문) ──
(function () {
  function go() { window.WG_APP = window.DCMount(Component, document.getElementById('root'), document.getElementById('dc')); if (window.WG_DIAG) window.WG_DIAG.hook(window.WG_APP); }
  var t = Math.floor(Date.now() / 600000);
  fetch('data.json?t=' + t, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) { window.WG_DATA = d; }).catch(function () { window.WG_DATA = {}; }).then(go, go);
})();
