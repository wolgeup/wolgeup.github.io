/* 주식으로 노후준비 홈페이지(금쪽 홈페이지 것 그대로) — 디자인 시안(.dc.html) 템플릿을 그대로 그리는 작은 렌더러(외부 라이브러리 X)
   · {{ 값 }} · <sc-if value> · <sc-for list as> · onClick/onChange/onSubmit · value · style 만 해석
   · 시안 마크업·문구·순서는 index.html 의 <template id="dc"> 에 손대지 않고 그대로 들어 있음 */
(function () {
  function DCLogic(p) { this.props = p || {}; this.state = {}; }
  DCLogic.prototype.setState = function (o) {
    Object.assign(this.state, typeof o === 'function' ? o(this.state) : o);
    if (!this.__q) { this.__q = true; var me = this; Promise.resolve().then(function () { me.__q = false; me.__render(); }); }
  };
  window.DCLogic = DCLogic;

  function get(scope, expr) {
    expr = expr.trim();
    if (expr === 'true') return true; if (expr === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return parseFloat(expr);
    var parts = expr.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) { if (v == null) return undefined; v = v[parts[i]]; }
    return v;
  }
  var ONE = /^\s*\{\{([^}]+)\}\}\s*$/, ANY = /\{\{([^}]+)\}\}/g;
  var EV = { onclick: 'click', onchange: 'input', onsubmit: 'submit' };

  function build(node, scope, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(node.nodeValue.replace(ANY, function (_, e) { var v = get(scope, e); return v == null ? '' : String(v); }))); return; }
    if (node.nodeType !== 1) return;
    var tag = node.tagName.toLowerCase();
    if (tag === 'sc-if') {
      var m = ONE.exec(node.getAttribute('value') || '');
      if (m && get(scope, m[1])) for (var c = node.firstChild; c; c = c.nextSibling) build(c, scope, out);
      return;
    }
    if (tag === 'sc-for') {
      var lm = ONE.exec(node.getAttribute('list') || ''), as = node.getAttribute('as');
      var list = (lm && get(scope, lm[1])) || [];
      for (var i = 0; i < list.length; i++) {
        var s2 = Object.create(scope); s2[as] = list[i];
        for (var c2 = node.firstChild; c2; c2 = c2.nextSibling) build(c2, s2, out);
      }
      return;
    }
    var el = document.createElement(tag);
    for (var a = 0; a < node.attributes.length; a++) {
      var at = node.attributes[a], n = at.name, val = at.value;
      if (n.indexOf('hint-') === 0) continue;
      var mm = ONE.exec(val);
      if (EV[n]) { var fn = mm && get(scope, mm[1]); if (typeof fn === 'function') el.addEventListener(EV[n], fn); continue; }
      if (mm) {
        var v = get(scope, mm[1]);
        if (n === 'value') { el.__v = v == null ? '' : String(v); continue; }
        if (v === false || v == null) continue;
        el.setAttribute(n, v === true ? '' : String(v));
      } else el.setAttribute(n, val.replace(ANY, function (_, e) { var x = get(scope, e); return x == null ? '' : String(x); }));
    }
    for (var c3 = node.firstChild; c3; c3 = c3.nextSibling) build(c3, scope, el);
    if (el.__v !== undefined) el.value = el.__v;
    out.appendChild(el);
  }

  function pathOf(el, root) { var p = []; while (el && el !== root) { var i = 0, s = el; while ((s = s.previousElementSibling)) i++; p.unshift(i); el = el.parentElement; } return el === root ? p : null; }
  function atPath(root, p) { var el = root; for (var i = 0; i < p.length && el; i++) el = el.children[p[i]]; return el; }

  // 12/21 사장님: 한글 입력(IME) — 조합 중 다시 그리기·Enter 보내기 막음
  var IME = { on: false, wait: false, comp: null };
  document.addEventListener('compositionstart', function () { IME.on = true; }, true);
  document.addEventListener('compositionend', function () { IME.on = false; if (IME.wait && IME.comp) { IME.wait = false; setTimeout(function () { IME.comp.__render(); }, 0); } }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.isComposing) e.preventDefault(); }, true);
  window.DCMount = function (Comp, root, tplEl) {
    var tpl = tplEl.content, comp = new Comp({}); IME.comp = comp;
    comp.__render = function () {
      if (IME.on) { IME.wait = true; return; }                 // 12/21: 한글 조합 중엔 다시 그리지 않음(자모 풀림 방지) → 조합 끝나면 한 번
      var act = document.activeElement, fp = null, sel = null;
      if (act && root.contains(act) && (act.tagName === 'INPUT' || act.tagName === 'SELECT')) { fp = pathOf(act, root); try { sel = [act.selectionStart, act.selectionEnd]; } catch (_) {} }
      var vals = comp.renderVals(), frag = document.createDocumentFragment();
      for (var c = tpl.firstChild; c; c = c.nextSibling) build(c, vals, frag);
      root.replaceChildren(frag);
      if (fp) { var el = atPath(root, fp); if (el && el.focus) { el.focus(); try { if (sel && sel[0] != null) el.setSelectionRange(sel[0], sel[1]); } catch (_) {} } }
    };
    comp.__render();
    if (comp.componentDidMount) comp.componentDidMount();
    return comp;
  };
})();
