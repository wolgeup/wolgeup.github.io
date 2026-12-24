/* 금쪽 주식상담소 홈페이지 — 기본 틀(dc_runtime · 화면 이름 #consult #diag #free · 채팅 흐름)
   12/24 사장님: '상담 특화' — 메인 ① 내 종목 상담 신청(종목명 → 평단가 → 보유 상황 → 동의 → 번호) ② 내 종목 셀프 진단 ③ 관리종목 위험 알림 · 무료방은 작게 */
class Component extends DCLogic {
  get DATA() { return window.WG_DATA || {}; }
  get RISK() { return window.GJ_RISK || null; }
  constructor(p){ super(p); this.state = { page: 'home', sel: { style: [], sec: [] }, draft: '', msgs: null, mode: 'menu', menu: '', hold: '', avg: '', situ: '', c: { avg:'50000', qty:'100', cur:'47000', tgt:'55000', add:'45000', aq:'100', stop:'44000' } }; }
  flow(kind) {
    const bot = (t) => ({ who: 'bot', text: t });
    if (kind === 'consult') return { msgs: [bot('💬 내 종목 상담 신청이에요.\n종목진단과 매수·매도 타점을 알려 드려요.'), bot(this.ASK_HOLD())], mode: 'holding', menu: 'consult', hold: '', avg: '', situ: '', draft: '', sel: { style: [], sec: [] } };
    return { msgs: [bot('🚀 매일 10% 이상 급등주 무료방 신청이에요.'), bot(this.STYLE_P)], mode: 'style', menu: 'interest', hold: '', avg: '', situ: '', draft: '', sel: { style: [], sec: [] } };
  }
  ASK_HOLD() { return '상담받고 싶은 종목명을 보내주세요.\n(예: 삼성전자)'; }
  ASK_AVG(n) { return n + ' 평단가(산 가격)를 알려주세요.\n(예: 55000원)\n모르시면 \'건너뛰기\'를 눌러주세요.'; }
  ASK_SITU() { return '보유 상황도 알려주시면 더 정확하게 봐 드려요.\n아래에서 고르시거나 직접 적어 주세요.\n(예: 100주, -20% 손실 중)\n없으시면 \'건너뛰기\'를 눌러주세요.'; }
  get STYLE_P() { return '좋아하는 투자 스타일을 골라주세요.\n여러 개 골라도 돼요.\n다 고르면 \'다 골랐어요\'를 눌러주세요.'; }
  get SEC_P() { return '관심 있는 분야도 골라주세요.\n여러 개 골라도 돼요.\n없으면 \'선택하지 않고 넘어가기\'를 눌러주세요.'; }
  consultConsent() { return this.consentText('💬 ' + (this.state.hold ? '입력하신 ' + this.state.hold + ' ' : '') + '상담 신청을 위해 아래 안내를 확인해 주세요.'); }
  chipVals(mode, me, bot) {
    const STYLES = ['단기 스윙', '저평가 우량주', '단타·스캘핑', '종가 베팅', '장기 투자'];
    const SECS = ['반도체', '원전', '신재생', 'ESS·2차전지', '바이오', '기타'];
    const SITU = ['수익 중', '-10% 안쪽 손실', '-10~-30% 손실', '-30% 넘게 손실', '아직 안 샀어요(매수 고민)'];
    const ON = 'min-height: 46px; padding: 0 18px; border-radius: 999px; border: 1px solid #f5c242; background: #f5c242; color: #1a0a0e; font-size: 15px; font-weight: 700; cursor: pointer; font-family: inherit';
    const OFF = 'min-height: 46px; padding: 0 18px; border-radius: 999px; border: 1px solid #5a2a30; background: transparent; color: #ecdccd; font-size: 15px; font-weight: 700; cursor: pointer; font-family: inherit';
    const GO = 'min-height: 46px; padding: 0 20px; border-radius: 999px; border: 1px solid #f5c242; background: transparent; color: #ffd970; font-size: 15px; font-weight: 700; cursor: pointer; font-family: inherit';
    const sel = this.state.sel || { style: [], sec: [] };
    const toggle = (g, o) => () => { const cur = (sel[g] || []).slice(); const i = cur.indexOf(o); if (i >= 0) cur.splice(i, 1); else cur.push(o); this.setState({ sel: Object.assign({}, sel, { [g]: cur }) }); };
    const toConsent = (picked) => this.push((picked ? [me(picked)] : []).concat([bot(this.consentText('🚀 구독자 전용 급등주 신청을 위해 아래 안내를 확인해 주세요.'))]), 'consent');
    if (mode === 'avg') return [{ label: '건너뛰기', style: OFF, pick: () => this.push([me('건너뛰기'), bot(this.ASK_SITU())], 'situ', { avg: '' }) }];
    if (mode === 'situ') {
      const out = SITU.map((o) => ({ label: o, style: OFF, pick: () => { this.state.situ = o; this.push([me(o), bot(this.consultConsent())], 'consent', { situ: o }); } }));
      out.push({ label: '건너뛰기', style: OFF, pick: () => { this.state.situ = ''; this.push([me('건너뛰기'), bot(this.consultConsent())], 'consent', { situ: '' }); } });
      return out;
    }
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
  riskVals() {
    // 관리종목 위험 알림 — site/risk.json(build_risk.py · 한국거래소 KIND 저장본)만 · 없으면 칸 숨김
    const R = this.RISK, items = (R && R.items) || [];
    const md = (s) => s ? (+s.slice(5, 7)) + '/' + (+s.slice(8, 10)) : '';
    const row = (i) => ({ name: i.name, kind: i.kind, date: i.date ? md(i.date) + ' 지정' : '지정일 확인 중', reason: i.reason || '사유 확인 중',
      halt: !!i.halt, kc: i.kind === '관리종목' ? '#ff8a7a' : '#f5bd85', diag: !!i.diag,
      open: () => { if (window.WG_DIAG && window.WG_DIAG.open) window.WG_DIAG.open({ c: i.code, n: i.name }); } });
    const asof = R && R.asof ? R.asof.slice(5).replace('-', '/') : '';
    return { hasRisk: items.length > 0, riskTop: items.slice(0, 5).map(row), riskList: items.slice(0, 15).map(row),
             riskAsof: asof, riskNA: (R && R.n_admin) || 0, riskNW: (R && R.n_warn) || 0, riskSrc: (R && R.src) || '' };
  }
  openPage(id) {
    const ok = ['home', 'diag', 'calc', 'apply', 'consult'];   // 12/24 사장님: 관리종목 위험 알림 뺌(#risk → 홈)
    if (ok.indexOf(id) < 0) id = 'home';
    if (id === 'risk' && !(this.RISK && (this.RISK.items || []).length)) id = 'home';
    const extra = (id === 'apply' || id === 'consult') ? this.flow(id) : {};
    this.setState(Object.assign({ page: id }, extra));
    try { window.scrollTo(0, 0); } catch (_) {}
  }
  componentDidMount() { this.hookHistory(); }
  hookHistory() {
    if (this._hooked) return; this._hooked = true;
    try {
      let h = ((location.hash || '').slice(1) === 'free') ? 'apply' : (location.hash || '').slice(1);
      const _q = location.search || ''; const _f = (/[?&]from=([A-Za-z0-9_-]{1,64})/.exec(_q) || [])[1] || ''; const _yt = /(^|_)(yt|long|short|shorts|profile|cmt|pin|desc)(_|$)/.test(_f) || /youtube\.com|youtu\.be/.test(document.referrer || ''); if (_yt && (['free', 'apply', 'consult', 'sms', 'join'].indexOf(h) >= 0 || /[?&]go=apply/.test(_q))) h = '';   // ★12/24 사장님: 유튜브 링크 = 홈 첫 화면 먼저
      if (h && h !== 'home') { history.replaceState({ p: 'home' }, '', location.pathname + location.search); history.pushState({ p: h }, '', '#' + h); this.openPage(h); }
      else history.replaceState({ p: 'home' }, '', location.pathname + location.search);
      window.addEventListener('popstate', (ev) => { let p = (ev.state && ev.state.p) || (location.hash || '').slice(1) || 'home'; if (p === 'free') p = 'apply'; this.openPage(p); });
    } catch (_) {}
  }
  navVals() {
    if (!this._hooked) { try { setTimeout(() => this.hookHistory(), 0); } catch (_) {} }
    const NAMES = { diag: '내 종목 셀프 진단', risk: '관리종목 위험 알림', calc: '상황별 수익률 계산기', apply: '무료방 신청', consult: '내 종목 상담 신청' };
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
    out.isConsult = consult;
    out.applyKicker = consult ? 'CONSULT' : 'JOIN';
    out.applyTitle = consult ? '내 종목 상담 신청' : '무료방 신청';
    out.applySub = consult ? '종목명·평단가·보유 상황을 남겨주시면 종목진단과 매수·매도 타점을 알려 드려요.' : '여기서 바로 신청하실 수 있어요.';
    out.disclaimer = this.DATA.disclaimer || '';
    return out;
  }
  calcVals() {
    // ★12/24 사장님: 상황별 수익률 계산기 — ① 지금 ② 목표가 ③ 물타기 ④ 손절가 (수수료 0.015% 사고팔 때 · 매도 세금 0.20%)
    const c = this.state.c, n = (k) => parseFloat(c[k]) || 0;
    const won = (x) => (x > 0 ? '+' : x < 0 ? '-' : '') + Math.round(Math.abs(x)).toLocaleString('ko-KR') + '원';
    const wonP = (x) => Math.round(x).toLocaleString('ko-KR') + '원';
    const pct = (x) => (x > 0 ? '+' : '') + x.toFixed(2) + '%';
    const col = (x) => x > 0 ? '#ff6b6b' : x < 0 ? '#6ea8ff' : '#f7efe6';
    const FEE = 0.00015, TAX = 0.002;
    const out = {};
    Object.keys(c).forEach((k) => { out['v_' + k] = c[k]; out['on_' + k] = (e) => this.setState({ c: Object.assign({}, this.state.c, { [k]: e.target.value }) }); });
    const pl = (avg, q, px) => { const b = avg * q, s = px * q; const p = s - b - b * FEE - s * (FEE + TAX); return [b ? p / (b + b * FEE) * 100 : 0, p]; };
    const avg = n('avg'), q = n('qty'), cur = n('cur'), tgt = n('tgt'), add = n('add'), aq = n('aq'), stop = n('stop');
    const ok = avg > 0 && q > 0;
    const set = (k, px) => { if (!ok || !(px > 0)) { out[k + '_r'] = '—'; out[k + '_w'] = '—'; out[k + '_rc'] = '#f7efe6'; return; } const [r, w] = pl(avg, q, px); out[k + '_r'] = pct(r); out[k + '_w'] = won(w); out[k + '_rc'] = col(r); };
    set('k', cur); set('t', tgt); set('s', stop);
    out.k_be = ok && cur > 0 ? (cur > avg ? '이미 평단 위' : cur === avg ? '평단과 같음' : pct((avg / cur - 1) * 100) + ' 오르면 본전') : '—';
    out.t_up = cur > 0 && tgt > 0 ? pct((tgt / cur - 1) * 100) : '—';
    out.s_dn = cur > 0 && stop > 0 ? pct((stop / cur - 1) * 100) : '—';
    const mq = q + aq, mamt = avg * q + add * aq, mavg = mq ? mamt / mq : 0;
    out.m_avg = ok && aq > 0 && add > 0 ? wonP(mavg) : '—'; out.m_q = ok && aq > 0 ? mq.toLocaleString('ko-KR') + '주' : '—'; out.m_amt = ok && aq > 0 && add > 0 ? wonP(mamt) : '—';
    if (ok && aq > 0 && add > 0 && cur > 0) { const [r] = pl(mavg, mq, cur); out.m_r = pct(r); out.m_rc = col(r); out.m_be = cur > mavg ? '이미 새 평단 위' : Math.abs(cur - mavg) < 0.5 ? '새 평단과 같음' : pct((mavg / cur - 1) * 100) + ' 오르면 본전'; }
    else { out.m_r = '—'; out.m_rc = '#f7efe6'; out.m_be = '—'; }
    return out;
  }
  start() {
    return [
      { who: 'bot', text: '금쪽 주식상담소입니다.\n갖고 계신 종목, 혼자 고민하지 마세요.' },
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
    const ASK_HOLD = this.ASK_HOLD();
    const GUARD = '\n\n정보만 빼 가는 타 업체 계정이 많아서, 번호 확인된 분만 입장하실 수 있어요.\n※ 방 안 정보의 무단 유출은 금지돼요.';
    // 상담 흐름엔 무료방 말(입장·방) X → 상담용 안내
    const GUARD_C = '\n\n정보만 빼 가는 타 업체 계정이 많아서, 번호가 확인된 분께만 상담 문자를 보내드려요.\n' + (this.state.hold ? '입력하신 종목(' + this.state.hold + ')을 확인해서 연락드릴게요.' : '상담받고 싶은 종목은 문자로 편하게 알려 주세요.');
    const mode = this.state.mode;
    const home = { label: '🏠 처음으로', pick: () => this.setState(this.flow(this.state.page)) };
    let choices = [];
    if (mode === 'hconfirm') choices = [
      { label: '✅ 맞아요', pick: () => this.push([me('✅ 맞아요'), bot(this.ASK_AVG(this.state.hold))], 'avg') },
      { label: '✏️ 다시 입력', pick: () => this.push([me('✏️ 다시 입력'), bot(ASK_HOLD)], 'holding') }
    ];
    if (mode === 'consent') choices = [
      { label: '✅ 네, 안내받을게요', pick: () => this.push([me('✅ 네, 안내받을게요'), bot((this.state.menu === 'consult' ? '💬 상담 문자 받으실 휴대폰 번호를 입력해 주세요.' : '급등주 받으실 휴대폰 번호를 입력해 주세요.') + '\n(예: 010-1234-5678)' + (this.state.menu === 'consult' ? GUARD_C : GUARD))], 'phone') },
      { label: '다음에 할게요', pick: () => this.push([me('다음에 할게요'), bot('괜찮아요! 편하실 때 언제든 다시 신청하실 수 있어요.')], 'end') }
    ];
    if (mode === 'end') choices = [home];
    const chips = this.chipVals(mode, me, bot);
    if (chips) choices = chips;
    const BTN = 'min-height: 46px; padding: 0 18px; border-radius: 999px; border: 1px solid #f5c242; background: transparent; color: #ffd970; font-size: 15px; font-weight: 700; cursor: pointer; font-family: inherit';
    choices = choices.map((c) => Object.assign({ style: BTN }, c));
    const shaped = (this.state.msgs || this.start()).map((m) => ({
      text: m.text,
      rowStyle: m.who === 'bot' ? 'display: flex; justify-content: flex-start' : 'display: flex; justify-content: flex-end',
      bubbleStyle: m.who === 'bot'
        ? 'max-width: 85%; background: #3a1820; color: #f7efe6; padding: 12px 16px; border-radius: 4px 16px 16px 16px; font-size: 15px; line-height: 1.6; white-space: pre-line'
        : 'max-width: 85%; background: #f5c242; color: #1a0a0e; padding: 12px 16px; border-radius: 16px 4px 16px 16px; font-size: 15px; line-height: 1.6; font-weight: 500; white-space: pre-line'
    }));
    const inputMode = mode === 'holding' || mode === 'avg' || mode === 'situ' || mode === 'phone' || mode === 'sec_other';
    const PH = { phone: '010-1234-5678', sec_other: '예: 로봇, 방산', holding: '예: 삼성전자', avg: '예: 55000원', situ: '예: 100주, -20% 손실 중' };
    return Object.assign(this.calcVals(), this.navVals(), this.riskVals(), {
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
        else if (mode === 'sec_other') this.push([me(v), bot(this.consentText('🚀 구독자 전용 급등주 신청을 위해 아래 안내를 확인해 주세요.'))], 'consent', { secOther: v });
        else if (mode === 'phone') {
          const d = v.replace(/[^0-9]/g, '');
          if (!/^01[0-9]{8,9}$/.test(d)) { this.push([me(v), bot('번호를 다시 확인해 주세요.\n(예: 010-1234-5678)')], 'phone'); return; }
          const st = this.state, sel = st.sel || { style: [], sec: [] };
          const isC = st.menu === 'consult';
          // 상담: hold 한 칸에 '종목 / 평단 … / 상황'(신청 기록 칸 · 80자)
          const hold = isC ? [st.hold, st.avg ? '평단 ' + st.avg : '', st.situ].filter(Boolean).join(' / ') : (st.hold || '');
          const lead = { menu: isC ? 'consult' : 'interest', styles: sel.style || [], sectors: (sel.sec || []).concat(st.secOther ? ['기타: ' + st.secOther] : []), hold: hold, phone: d };
          this.push([me(v)], 'wait');
          window.WG_SUBMIT(lead).then(() => {
            if (isC) this.push([bot('📱 번호를 받았어요.'), bot('✅ 상담 신청 완료됐어요!\n' + (st.hold ? '입력하신 종목(' + st.hold + ')을 확인해서 상담 문자 보내드릴게요.' : '확인 뒤 상담 문자 보내드릴게요.')), bot('⚠️ 상담으로 받으신 정보를 외부에 무단으로 유출·재배포하는 것을 금지하며, 무단 유출 시 법적 책임을 물을 수 있습니다.')], 'end');
            else this.push([bot('📱 번호를 받았어요.'), bot('✅ 신청 완료됐어요!'), bot('⚠️ 구독자 전용 정보예요. 방 안의 정보를 외부에 무단으로 유출·재배포하는 것을 금지하며, 무단 유출 시 법적 책임을 물을 수 있습니다.')], 'end');
          }).catch((err) => {
            this.push([bot((err && err.wgMsg) || '잠시 연결이 원활하지 않아요. 번호를 한 번 더 보내주세요.\n(계속 안 되면 잠시 뒤 다시 시도해 주세요)')], 'phone');
          });
        }
      }
    });
  }
}

// ── 데이터 불러오기 → 그리기 (data.json = 고지문 · risk.json = 관리종목 위험 알림, 없으면 칸 숨김) ──
(function () {
  function go() { window.WG_APP = window.DCMount(Component, document.getElementById('root'), document.getElementById('dc')); if (window.WG_DIAG) window.WG_DIAG.hook(window.WG_APP); }
  var t = Math.floor(Date.now() / 600000);
  var a = fetch('data.json?t=' + t, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) { window.WG_DATA = d; }).catch(function () { window.WG_DATA = {}; });
  var b = fetch('risk.json?t=' + t, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { window.GJ_RISK = d; }).catch(function () { window.GJ_RISK = null; });
  Promise.all([a, b]).then(go, go);
})();
