/* Editor: página, seleção, digitação, desfazer e salvamento. */
(function () {
  'use strict';
  const W = window.W;
  const $ = (id) => document.getElementById(id);
  const S = W.S = { aula: 1, docs: {}, ini: {}, id: null, zoom: 100, regua: true, res: {}, nome: '' };
  const VERSAO = 1;
  W.CMPX = 96 / 2.54;
  W.TAM = { A4: [21, 29.7], Carta: [21.59, 27.94], A5: [14.8, 21] };
  W.FONTES = { Calibri: 'Calibri, Carlito, "Segoe UI", sans-serif', 'Calibri Light': '"Calibri Light", Calibri, Carlito, "Segoe UI", sans-serif', Arial: 'Arial, "Liberation Sans", sans-serif', 'Times New Roman': '"Times New Roman", "Liberation Serif", serif', Verdana: 'Verdana, "DejaVu Sans", sans-serif', Georgia: 'Georgia, serif', 'Courier New': '"Courier New", "Liberation Mono", monospace', 'Comic Sans MS': '"Comic Sans MS", cursive', Tahoma: 'Tahoma, Verdana, sans-serif' };
  W.D = () => S.docs[S.id];
  W.tema = () => W.AULAS[S.aula].temas.find((t) => t.id === S.id);
  W.corpo = () => document.querySelector('.folha .corpo');

  // ---------- parágrafos ----------
  W.pintar = (p) => {
    const D = W.D(), s = p.dataset, e = W.estilo(s.st, D && D.est), cel = !!p.closest('td'), st = p.style;
    st.textAlign = s.al || e.al || '';
    const ln = s.ln !== undefined ? +s.ln : cel ? 1 : e.ln;
    st.lineHeight = (ln * 1.22).toFixed(3);
    const nx = p.nextElementSibling, pv = p.previousElementSibling;
    st.marginTop = (s.sb !== undefined ? +s.sb : e.sb) + 'pt';
    st.marginBottom = (s.sa !== undefined ? +s.sa : cel ? 0 : s.li && nx && nx.dataset && nx.dataset.li ? 0 : e.sa) + 'pt';
    if (!pv && !cel) st.marginTop = '0';
    st.marginLeft = ((+s.il || 0) + (s.li ? 1.27 : 0)) + 'cm';
    st.textIndent = s.pl ? s.pl + 'cm' : '';
    st.fontFamily = W.FONTES[e.font] || e.font; st.fontSize = e.size + 'pt'; st.color = '#' + e.color;
    st.fontWeight = e.b ? 'bold' : ''; st.fontStyle = e.i ? 'italic' : '';
  };
  W.pintarTudo = () => document.querySelectorAll('#folhas p').forEach(W.pintar);
  const ATOMO = '.fnr,.mf,.seq,.pgn,.img';
  W.arruma = (p) => { // remove trechos vazios e garante altura no parágrafo vazio
    if (!p) return;
    p.querySelectorAll('span,a').forEach((x) => { if (!x.matches(ATOMO) && !x.closest(ATOMO) && !x.textContent && !x.querySelector(ATOMO + ',br')) x.remove(); });
    p.normalize();
    if (!p.textContent && !p.querySelector(ATOMO)) p.innerHTML = '<br>';
  };

  // ---------- seleção ----------
  W.REG = '.corpo,.cab,.rod,.tbx-in,.nt';
  W.R = null;
  const el = (n) => (n && n.nodeType === 3 ? n.parentElement : n);
  W.regiao = () => (W.R && el(W.R.commonAncestorContainer) && el(W.R.commonAncestorContainer).closest(W.REG)) || null;
  document.addEventListener('selectionchange', () => {
    const s = getSelection(); if (!s.rangeCount) return;
    const r = s.getRangeAt(0), e = el(r.commonAncestorContainer);
    if (!e || !e.closest || !e.closest('#folhas') || !e.closest(W.REG)) return;
    if (W.R && (r.startContainer !== W.R.startContainer || r.startOffset !== W.R.startOffset)) W.pend = null;
    W.R = r.cloneRange(); marcaCelulas(); if (W.estadoFaixa) W.estadoFaixa();
  });
  W.sel = (r) => { // aplica e guarda a seleção
    if (!r) return; const reg = el(r.commonAncestorContainer).closest(W.REG); if (reg) reg.focus({ preventScroll: true });
    const s = getSelection(); s.removeAllRanges(); s.addRange(r); W.R = r.cloneRange();
  };
  W.caret = (node, off) => { const r = document.createRange(); r.setStart(node, off); r.collapse(true); W.sel(r); };
  W.caretFim = (p) => { const r = document.createRange(); r.selectNodeContents(p); if (p.lastChild && p.lastChild.tagName === 'BR') r.setStartBefore(p.lastChild); r.collapse(p.lastChild && p.lastChild.tagName === 'BR'); W.sel(r); };
  W.caretIni = (p) => { const r = document.createRange(); r.selectNodeContents(p); r.collapse(true); W.sel(r); };
  W.garante = () => { // há sempre um ponto de inserção
    if (W.R && document.contains(W.R.startContainer) && W.regiao()) { const s = getSelection(); if (!s.rangeCount || !W.regiao().contains(s.anchorNode)) W.sel(W.R); return W.R; }
    const c = W.corpo(); W.caretFim([...c.querySelectorAll('p')].pop()); return W.R;
  };
  W.pDe = (n) => { const e = el(n); return e && e.closest('p'); };
  W.par = () => { const r = W.R; if (!r) return null; let p = W.pDe(r.startContainer); if (!p) { const n = r.startContainer.childNodes[r.startOffset] || r.startContainer.lastChild; p = n && (n.tagName === 'P' ? n : n.querySelector && n.querySelector('p')); } return p; };
  W.pars = () => {
    const r = W.garante(); if (r.collapsed) return [W.par()].filter(Boolean);
    const reg = W.regiao(); let ps = [...reg.querySelectorAll('p')].filter((p) => r.intersectsNode(p) && p.closest(W.REG) === reg);
    if (ps.length > 1) { // clique triplo costuma "encostar" no parágrafo seguinte
      const u = ps[ps.length - 1], t = document.createRange(); t.selectNodeContents(u); t.setEnd(r.endContainer, r.endOffset);
      if (u.contains(r.endContainer) && !t.toString() && (r.endContainer !== u || r.endOffset === 0)) ps.pop();
    }
    const cs = W.celulas(); if (cs.length > 1) ps = cs.flatMap((c) => [...c.querySelectorAll('p')]);
    return ps;
  };
  W.textos = (r) => { // nós de texto dentro da seleção, já cortados nas pontas
    const reg = W.regiao(), alvo = new Set(W.pars()), out = [];
    const w = document.createTreeWalker(reg, NodeFilter.SHOW_TEXT);
    const { startContainer: sc, startOffset: so, endContainer: ec, endOffset: eo } = r; const lista = [];
    while (w.nextNode()) { const n = w.currentNode; if (r.intersectsNode(n) && alvo.has(W.pDe(n)) && !n.parentElement.closest('.seq,.fnr,.pgn,.img')) lista.push(n); }
    for (let n of lista) {
      let a = n === sc ? so : 0, b = n === ec ? eo : n.length; if (b <= a) continue;
      if (b < n.length) n.splitText(b);
      if (a > 0) n = n.splitText(a);
      out.push(n);
    }
    return out;
  };

  // ---------- formatação de caracteres ----------
  const isola = (t) => { // garante um <span> só para este texto
    let s = t.parentElement;
    if (s.tagName !== 'SPAN' || s.className) { const n = document.createElement('span'); t.replaceWith(n); n.append(t); return n; }
    if (s.childNodes.length === 1) return s;
    const antes = s.cloneNode(false), dep = s.cloneNode(false);
    while (s.firstChild && s.firstChild !== t) antes.append(s.firstChild);
    while (t.nextSibling) dep.append(t.nextSibling);
    if (antes.childNodes.length) s.before(antes); if (dep.childNodes.length) s.after(dep);
    return s;
  };
  W.runDe = (n) => { // formatação efetiva no ponto n
    const p = W.pDe(n), D = W.D(); const base = Object.assign({ b: false, i: false, u: false, s: false, hl: null }, W.estilo(p && p.dataset.st, D.est));
    const ch = []; for (let e = el(n); e && e !== p; e = e.parentElement) ch.unshift(e);
    for (const e of ch) { const s = e.style; if (s.fontWeight) base.b = s.fontWeight === 'bold'; if (s.fontStyle) base.i = s.fontStyle === 'italic'; const td = s.textDecorationLine || s.textDecoration; if (td) { base.u = /underline/.test(td); base.s = /through/.test(td); } if (s.color) base.color = W.hex(s.color); if (s.backgroundColor) base.hl = W.hex(s.backgroundColor); if (s.fontSize) base.size = parseFloat(s.fontSize); if (s.fontFamily) base.font = s.fontFamily.split(',')[0].replace(/"/g, ''); if (e.tagName === 'A') base.link = e.getAttribute('href'); }
    return base;
  };
  const poe = (s, k, v, cur) => {
    if (k === 'b') s.style.fontWeight = v ? 'bold' : 'normal';
    else if (k === 'i') s.style.fontStyle = v ? 'italic' : 'normal';
    else if (k === 'u' || k === 's') { const u = k === 'u' ? v : cur.u, r = k === 's' ? v : cur.s; s.style.textDecoration = [u && 'underline', r && 'line-through'].filter(Boolean).join(' ') || 'none'; }
    else if (k === 'color') s.style.color = '#' + v;
    else if (k === 'hl') s.style.backgroundColor = v ? '#' + v : '';
    else if (k === 'size') s.style.fontSize = v + 'pt';
    else if (k === 'font') s.style.fontFamily = W.FONTES[v] || v;
    if (!s.getAttribute('style')) s.removeAttribute('style');
  };
  const palavra = (r) => { // como no Word: cursor no meio da palavra formata a palavra
    const n = r.startContainer; if (n.nodeType !== 3) return null; const t = n.data, o = r.startOffset, L = /[\p{L}\p{N}]/u;
    if (!(o > 0 && o < t.length && L.test(t[o - 1]) && L.test(t[o]))) return null;
    let a = o, b = o; while (a > 0 && L.test(t[a - 1])) a--; while (b < t.length && L.test(t[b])) b++;
    const q = document.createRange(); q.setStart(n, a); q.setEnd(n, b); return q;
  };
  W.fmt = (k, v) => {
    let r = W.garante(), volta = null;
    if (r.collapsed) { const q = palavra(r); if (!q) { W.pend = Object.assign({}, W.pend, { [k]: v }); W.regiao().focus({ preventScroll: true }); W.estadoFaixa(); return; } volta = true; W.sel(q); r = W.R; }
    const ts = W.textos(r); if (!ts.length) return;
    ts.forEach((t) => { const cur = W.runDe(t); poe(isola(t), k, v, cur); });
    const q = document.createRange(); q.setStart(ts[0], 0); const u = ts[ts.length - 1]; q.setEnd(u, u.length); if (volta) q.collapse(false);
    W.sel(q); W.mudou();
  };
  W.alterna = (k) => { const r = W.garante(); let on; if (r.collapsed) on = W.pend && k in W.pend ? W.pend[k] : W.runDe(r.startContainer)[k]; else { const ts = W.textos(r); on = ts.length && ts.every((t) => W.runDe(t)[k]); } W.fmt(k, !on); };
  W.limpa = () => { const r = W.garante(); const ts = W.textos(r); ts.forEach((t) => { const s = isola(t); s.replaceWith(t); }); W.pars().forEach((p) => { ['al', 'ln', 'sa', 'sb', 'il', 'pl', 'li'].forEach((k) => delete p.dataset[k]); p.dataset.st = 'Normal'; }); W.mudou(); };

  // ---------- inserir texto e itens no cursor ----------
  W.poeNo = (node) => { // insere um elemento em linha no cursor e deixa o cursor depois dele
    let r = W.garante(); if (!r.collapsed) { W.apagaSel(); r = W.R; }
    const p = W.par(); if (p && !p.textContent && !p.querySelector(ATOMO)) { p.innerHTML = ''; r = document.createRange(); r.selectNodeContents(p); r.collapse(true); }
    // nunca dentro de um item protegido
    const at = el(r.startContainer).closest(ATOMO); if (at) { r = document.createRange(); r.setStartAfter(at); r.collapse(true); }
    r.insertNode(node); const q = document.createRange();
    if (node.nodeType === 3) q.setStart(node, node.length); else q.setStartAfter(node);
    q.collapse(true); W.sel(q);
  };
  W.texto = (t) => { const r0 = W.garante(); let s = document.createTextNode(t); if (W.pend) { const cur = W.runDe(r0.startContainer), sp = document.createElement('span'); sp.append(s); const m = Object.assign({}, cur, W.pend); Object.keys(W.pend).forEach((k) => poe(sp, k, W.pend[k], m)); const pai = el(r0.startContainer); if (pai.tagName === 'SPAN' && !pai.className && pai.getAttribute('style')) { const e = pai.getAttribute('style'); const n = sp.getAttribute('style') || ''; sp.setAttribute('style', e + ';' + n); const c = r0.cloneRange(); c.setEndAfter(pai); const resto = c.extractContents(); pai.after(resto); const q = document.createRange(); q.setStartAfter(pai); q.collapse(true); W.sel(q); } W.pend = null; W.poeNo(sp); W.caret(s, s.length); } else W.poeNo(s); };
  W.blocoAtual = () => { // elemento de primeiro nível (filho da região) onde está o cursor
    const reg = W.regiao(); let e = W.par() || el(W.R.startContainer); while (e && e.parentElement !== reg) e = e.parentElement; return e; };
  W.novoP = (st) => { const p = document.createElement('p'); if (st) p.dataset.st = st; p.innerHTML = '<br>'; return p; };
  W.poeBloco = (node) => { // insere um bloco (tabela, quebra, sumário) no lugar do cursor
    if (!W.regiao() || !W.regiao().matches('.corpo')) { W.caretFim([...W.corpo().querySelectorAll('p')].pop()); }
    const b = W.blocoAtual(), p = W.par();
    if (b && b.tagName === 'P') {
      if (!p.textContent && !p.querySelector(ATOMO)) { p.before(node); if (node.matches('.pb')) { /* mantém o parágrafo */ } else if (p.nextElementSibling && !node.matches('table')) p.remove(); }
      else { const r = W.R.cloneRange(); r.collapse(true); r.setEnd(p, p.childNodes.length); const f = r.extractContents(); const np = p.cloneNode(false); np.append(f); W.arruma(np); const temAntes = p.textContent.trim() || p.querySelector(ATOMO); p.after(np); np.before(node); if (!temAntes) p.remove(); else W.arruma(p); if (!np.textContent && !np.querySelector(ATOMO)) np.dataset.st = 'Normal'; }
    } else if (b) b.after(node); else W.corpo().append(node);
    if (!node.nextElementSibling) node.after(W.novoP());
  };

  // ---------- Enter, Backspace, Delete ----------
  const noInicio = (p, r) => { const q = document.createRange(); q.selectNodeContents(p); q.setEnd(r.startContainer, r.startOffset); return !q.toString() && !q.cloneContents().querySelector(ATOMO); };
  const noFim = (p, r) => { const q = document.createRange(); q.selectNodeContents(p); q.setStart(r.endContainer, r.endOffset); return !q.toString() && !q.cloneContents().querySelector(ATOMO); };
  const junta = (a, b) => { // junta o parágrafo b no fim de a
    const vazioA = !a.textContent && !a.querySelector(ATOMO), vazioB = !b.textContent && !b.querySelector(ATOMO);
    if (vazioA && !vazioB) { const m = document.createTextNode(''); a.remove(); b.prepend(m); W.caretIni(b); return b; }
    if (a.lastChild && a.lastChild.tagName === 'BR') a.lastChild.remove();
    const marca = document.createTextNode(''); a.append(marca); if (!vazioB) while (b.firstChild) a.append(b.firstChild); b.remove();
    if (!a.textContent && !a.querySelector(ATOMO)) { a.innerHTML = '<br>'; W.caretIni(a); } else W.caret(marca, 0);
    return a;
  };
  W.apagaSel = () => {
    const r = W.R; if (!r || r.collapsed) return;
    const cs = W.celulas(); if (cs.length > 1) { cs.forEach((c) => { c.innerHTML = '<p><br></p>'; }); W.caretIni(cs[0].querySelector('p')); return; }
    const ps = W.pars(), a = W.pDe(r.startContainer), b = W.pDe(r.endContainer);
    if (a && b && a !== b && a.parentElement === b.parentElement) { r.deleteContents(); if (b.isConnected) junta(a, b); else W.arruma(a); if (a.isConnected && !a.textContent) W.caretIni(a); }
    else if (a && a === b) { r.deleteContents(); if (!a.textContent && !a.querySelector(ATOMO)) { a.innerHTML = '<br>'; W.caretIni(a); } else W.sel(r); }
    else { const lim = r.cloneRange(); ps.forEach((p) => { const q = document.createRange(); q.selectNodeContents(p); if (p.contains(lim.startContainer)) q.setStart(lim.startContainer, lim.startOffset); if (p.contains(lim.endContainer)) q.setEnd(lim.endContainer, lim.endOffset); q.deleteContents(); W.arruma(p); }); if (ps[0]) W.caretFim(ps[0]); }
  };
  W.enter = () => {
    W.fechar();
    W.garante(); if (!W.R.collapsed) W.apagaSel(); autoLink();
    const p = W.par(), r = W.R; if (!p) return; if (W.regiao().matches('.nt')) return;
    const vazio = !p.textContent && !p.querySelector(ATOMO);
    if (vazio && p.dataset.li) { delete p.dataset.li; W.mudou(); return; }
    const cur = W.runDe(r.startContainer), noF = noFim(p, r);
    const q = r.cloneRange(); q.setEnd(p, p.childNodes.length); const f = q.extractContents();
    const np = p.cloneNode(false); delete np.dataset.n; np.append(f); W.arruma(np); W.arruma(p); p.after(np);
    if (noF && /^(Titulo|Subtitulo|Legenda|Citacao)/.test(p.dataset.st || '')) { np.dataset.st = 'Normal'; delete np.dataset.al; W.caretIni(np); W.pend = null; } else {
      W.caretIni(np);
      if (noF) { const b = W.estilo(np.dataset.st, W.D().est), m = {}; ['b', 'i', 'u', 's'].forEach((k) => { if (!!cur[k] !== !!b[k] && !cur.link) m[k] = cur[k]; }); ['size', 'font'].forEach((k) => { if (cur[k] !== b[k]) m[k] = cur[k]; }); if (!cur.link && cur.color !== b.color) m.color = cur.color; setTimeout(() => { if (Object.keys(m).length) { W.pend = m; W.estadoFaixa(); } }, 0); }
    }
    rola(); W.mudou();
  };
  const rola = () => { const p = W.par(); if (p) p.scrollIntoView({ block: 'nearest' }); };
  const autoLink = () => { const r = W.R; if (!r.collapsed || r.startContainer.nodeType !== 3 || el(r.startContainer).closest('a')) return; const n = r.startContainer, t = n.data.slice(0, r.startOffset), m = t.match(/(?:^|\s)((?:https?:\/\/|www\.)[^\s]+\.[^\s]{2,})$/i); if (!m) return; const ini = r.startOffset - m[1].length; const alvo = n.splitText(ini); const resto = alvo.splitText(m[1].length); const a = document.createElement('a'); a.setAttribute('href', /^www/i.test(m[1]) ? 'http://' + m[1] : m[1]); alvo.replaceWith(a); a.append(alvo); W.caret(resto, 0); };
  const atomoAntes = (r) => { let n = r.startContainer, o = r.startOffset; if (n.nodeType === 3) { if (o > 0) return null; } else if (o > 0) { n = n.childNodes[o - 1]; while (n && n.nodeType === 1 && !n.matches(ATOMO) && n.lastChild) n = n.lastChild; if (n && n.nodeType === 3 && !n.length) { /* segue */ } else return n && n.nodeType === 1 && n.matches(ATOMO) ? n : null; }
    const p = W.pDe(n); while (n && n !== p) { let s = n.previousSibling; while (s && s.nodeType === 3 && !s.length) s = s.previousSibling; if (s) { while (s.nodeType === 1 && !s.matches(ATOMO) && s.lastChild) s = s.lastChild; return s.nodeType === 1 && s.matches(ATOMO) ? s : null; } n = n.parentElement; } return null; };
  W.backspace = () => { // devolve true quando tratou
    const r = W.R; if (!r) return false; if (!r.collapsed) { W.apagaSel(); return true; }
    const at = atomoAntes(r); if (at) { const p = at.closest('p'); at.remove(); W.arruma(p); if (!p.textContent) W.caretIni(p); return true; }
    const p = W.par(); if (!p || !noInicio(p, r)) return false;
    if (p.dataset.li) { delete p.dataset.li; return true; }
    if (+p.dataset.il) { delete p.dataset.il; return true; }
    const a = p.previousElementSibling; if (!a) return true;
    if (a.tagName === 'P') junta(a, p); else if (a.matches('.pb')) a.remove(); else if (!p.textContent && p.nextElementSibling) { const x = p.nextElementSibling; if (x.tagName === 'P') { p.remove(); W.caretIni(x); } }
    return true;
  };
  W.del = () => {
    const r = W.R; if (!r) return false; if (!r.collapsed) { W.apagaSel(); return true; }
    const p = W.par(); if (!p || !noFim(p, r)) return false; const b = p.nextElementSibling; if (!b) return true;
    if (b.tagName === 'P') junta(p, b); else if (b.matches('.pb')) b.remove(); return true;
  };
  document.addEventListener('beforeinput', (ev) => {
    const reg = ev.target.closest && ev.target.closest(W.REG); if (!reg) return;
    const t = ev.inputType; const s = getSelection(); if (s.rangeCount) W.R = s.getRangeAt(0).cloneRange();
    if (t === 'insertParagraph') { ev.preventDefault(); W.enter(); }
    else if (t === 'insertLineBreak') { ev.preventDefault(); const b = document.createElement('br'); W.poeNo(b); if (!b.nextSibling || (b.nextSibling.nodeType === 3 && !b.nextSibling.length && !b.nextSibling.nextSibling)) b.after(document.createElement('br')); W.mudou(); }
    else if (t === 'deleteContentBackward') { if (W.backspace()) { ev.preventDefault(); W.mudou(); } }
    else if (t === 'deleteContentForward') { if (W.del()) { ev.preventDefault(); W.mudou(); } }
    else if (/^delete/.test(t) && !W.R.collapsed) { ev.preventDefault(); W.apagaSel(); W.mudou(); }
    else if (t === 'insertText' && ev.data) {
      if (ev.data === ' ' && autoLista()) { ev.preventDefault(); W.mudou(); return; }
      if (ev.data === ' ') autoLink();
      if (!W.R.collapsed || W.pend) { ev.preventDefault(); W.texto(ev.data); W.mudou(); }
    } else if (/^(format|insertOrdered|insertUnordered|history)/.test(t)) { ev.preventDefault(); if (t === 'historyUndo') W.desfazer(); if (t === 'historyRedo') W.refazer(); }
  });
  const autoLista = () => { const p = W.par(); if (!p || p.dataset.li || p.closest('td')) return false; const q = document.createRange(); q.selectNodeContents(p); q.setEnd(W.R.startContainer, W.R.startOffset); const t = q.toString(); if (!/^(\*|-|1[.)])$/.test(t)) return false; q.deleteContents(); p.dataset.li = t[0] === '1' ? 'number' : 'bullet'; W.arruma(p); W.caretIni(p); return true; };
  document.addEventListener('input', (ev) => { if (ev.target.closest && ev.target.closest(W.REG)) { const p = W.par(); if (p && !p.childNodes.length) p.innerHTML = '<br>'; W.mudou(true); } });
  document.addEventListener('paste', (ev) => {
    if (!ev.target.closest || !ev.target.closest(W.REG)) return; ev.preventDefault(); W.colar(ev.clipboardData.getData('text/plain'));
  });
  W.colar = (t) => { if (!t) return; const ls = t.replace(/\r/g, '').replace(/\n+$/, '').split('\n'); W.garante(); ls.forEach((l, i) => { if (i) W.enter(); if (l) W.texto(l); }); W.mudou(); };
  document.addEventListener('copy', () => { W.area = getSelection().toString(); }); document.addEventListener('cut', () => { W.area = getSelection().toString(); });
  document.addEventListener('drop', (ev) => { if (ev.target.closest && ev.target.closest('#folhas')) ev.preventDefault(); });

  // ---------- células ----------
  W.grade = (t) => { const g = []; [...t.rows].forEach((r, y) => { g[y] = g[y] || []; let x = 0; [...r.cells].forEach((c) => { while (g[y][x]) x++; for (let i = 0; i < c.rowSpan; i++) for (let j = 0; j < c.colSpan; j++) { (g[y + i] = g[y + i] || [])[x + j] = c; } x += c.colSpan; }); }); return g; };
  W.pos = (g, c) => { for (let y = 0; y < g.length; y++) { const x = g[y].indexOf(c); if (x >= 0) return [y, x]; } return null; };
  W.celula = () => { const e = W.R && el(W.R.startContainer); return e ? e.closest('td') : null; };
  W.celulas = () => { // retângulo de células selecionadas
    const a = W.celula(); if (!a) return []; const b = el(W.R.endContainer).closest('td'); if (!b || a === b || a.closest('table') !== b.closest('table')) return [a];
    const g = W.grade(a.closest('table')), p = W.pos(g, a), q = W.pos(g, b);
    const y0 = Math.min(p[0], q[0]), y1 = Math.max(p[0], q[0]), x0 = Math.min(p[1], q[1]), x1 = Math.max(p[1] + a.colSpan - 1, q[1] + b.colSpan - 1); const s = new Set();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y][x]) s.add(g[y][x]); return [...s];
  };
  function marcaCelulas() { document.querySelectorAll('.csel').forEach((c) => c.classList.remove('csel')); const cs = W.celulas(); const t = cs[0] && cs[0].closest('table'); document.querySelectorAll('table.multi').forEach((x) => x.classList.remove('multi')); if (cs.length > 1) { cs.forEach((c) => c.classList.add('csel')); t.classList.add('multi'); } }

  // ---------- página ----------
  W.medidas = () => { const pg = W.D().pg; let [w, h] = W.TAM[pg.tam] || W.TAM.A4; if (pg.ori === 'paisagem') [w, h] = [h, w]; return { w: w * W.CMPX, h: h * W.CMPX, m: pg.m.map((x) => x * W.CMPX) }; };
  W.numPaginas = 1;
  W.layout = () => {
    const f = document.querySelector('.folha'); if (!f) return; const D = W.D(), { w, h, m } = W.medidas(), GAP = 18;
    f.style.width = w + 'px'; f.style.minHeight = h + 'px'; f.style.padding = `${m[0]}px ${m[1]}px ${m[2]}px ${m[3]}px`; f.style.background = D.pg.cor ? '#' + D.pg.cor : '#fff';
    const c = W.corpo(); c.style.columnCount = D.pg.cols > 1 ? D.pg.cols : ''; c.style.columnGap = '1.25cm'; c.classList.toggle('cols', D.pg.cols > 1);
    ['cab', 'rod'].forEach((k) => { const e = f.querySelector(':scope > .' + k); e.style.left = m[3] + 'px'; e.style.right = m[1] + 'px'; e.classList.toggle('vz', !e.textContent.trim() && !e.querySelector('.pgn')); });
    // listas numeradas
    let n = 0; f.querySelectorAll('.corpo p').forEach((p) => { if (p.dataset.li === 'number') p.dataset.n = ++n + '.'; else { delete p.dataset.n; if (!p.closest('td') || p.dataset.li !== 'bullet') n = 0; } });
    // notas de rodapé: número pela ordem no texto; nota sem chamada some
    const refs = [...c.querySelectorAll('.fnr')], area = f.querySelector('.notas'); const ids = refs.map((r) => r.dataset.id);
    refs.forEach((r, i) => { r.textContent = i + 1; });
    [...area.querySelectorAll('.nota')].forEach((x) => { if (!ids.includes(x.dataset.id)) x.remove(); });
    ids.forEach((id, i) => { const x = area.querySelector(`.nota[data-id="${id}"]`); if (x) x.querySelector('.nn').textContent = i + 1; });
    if ([...area.children].map((x) => x.dataset.id).join() !== ids.join()) ids.forEach((id) => { const x = area.querySelector(`.nota[data-id="${id}"]`); if (x) area.append(x); });
    area.hidden = !ids.length;
    // legendas: numeração automática por rótulo
    const seq = {}; c.querySelectorAll('.seq').forEach((s) => { const k = s.dataset.s; seq[k] = (seq[k] || 0) + 1; if (s.textContent !== String(seq[k])) s.textContent = seq[k]; });
    // campos da mala direta
    c.querySelectorAll('.mf').forEach((x) => { const M = D.mala, i = M && M.lista ? M.lista.campos.indexOf(x.dataset.f) : -1; x.textContent = M && M.ver && i >= 0 ? M.lista.linhas[M.rec || 0][i] : '«' + x.dataset.f + '»'; });
    // quebras de página: completa a folha e desenha o vão
    f.querySelectorAll('.deco').forEach((x) => x.remove());
    const z = (S.zoom || 100) / 100, topo = f.getBoundingClientRect().top; let ini = 0; const pags = [];
    c.querySelectorAll('.pb').forEach((b) => { b.style.height = '0'; const y = (b.getBoundingClientRect().top - topo) / z; const fim = Math.max(ini + h, y + m[2]); b.style.height = (fim - y + GAP + m[0]) + 'px'; b.style.marginLeft = -m[3] + 'px'; b.style.marginRight = -m[1] + 'px'; pags.push([ini, fim]); ini = fim + GAP; });
    f.style.minHeight = ini + h + 'px'; const tot = f.offsetHeight; pags.push([ini, tot]); W.numPaginas = pags.length; W.paginas = pags;
    pags.forEach(([a, b], i) => {
      const d = document.createElement('div'); d.className = 'deco'; d.contentEditable = 'false'; d.style.top = a + 'px'; d.style.height = b - a + 'px'; let q = '';
      if (D.pg.wm) q += `<div class="wm${D.pg.wm.d === false ? ' hor' : ''}"><span style="font-size:${Math.min(96, (w * 1.15) / Math.max(6, D.pg.wm.t.length)) * 1.2}px">${W.esc(D.pg.wm.t)}</span></div>`;
      if (D.pg.borda) q += `<div class="borda ${D.pg.borda}"></div>`;
      d.innerHTML = q; f.append(d);
      if (i < pags.length - 1) { const g = document.createElement('div'); g.className = 'deco vao'; g.style.top = b + 'px'; g.style.height = GAP + 'px'; f.append(g); }
      const clone = (k, pos) => { const o = f.querySelector(':scope > .' + k); if (o.classList.contains('vz')) return; const x = o.cloneNode(true); x.className = 'deco faixa ' + k + 'c'; x.removeAttribute('contenteditable'); x.style.cssText = `left:${m[3]}px;right:${m[1]}px;${pos}`; x.querySelectorAll('.pgn').forEach((e) => { e.textContent = i + 1; }); f.append(x); };
      if (i > 0) clone('cab', `top:${a + 47}px`);
      if (i < pags.length - 1) clone('rod', `top:${b - 47}px;transform:translateY(-100%)`);
    });
    f.querySelectorAll(':scope > .cab .pgn').forEach((e) => { e.textContent = 1; }); f.querySelectorAll(':scope > .rod .pgn').forEach((e) => { e.textContent = pags.length; });
    W.desenhaTinta(); W.regua(); W.orto.pinta();
    const sp = $('paginas'); if (sp) { const pal = W.norm([...c.querySelectorAll('p')].map((p) => p.textContent).join(' ')); sp.textContent = `Página ${paginaDoCursor()} de ${pags.length}   ·   ${pal ? pal.split(' ').length : 0} palavras`; }
  };
  const paginaDoCursor = () => { const p = W.par(); if (!p || !W.corpo().contains(p)) return 1; return W.paginaDe(p); };
  W.paginaDe = (e) => { const f = document.querySelector('.folha'), y = (e.getBoundingClientRect().top - f.getBoundingClientRect().top) / (S.zoom / 100); const i = W.paginas.findIndex((q) => y < q[1]); return (i < 0 ? W.paginas.length : i + 1); };
  W.regua = () => { const r = $('regua'); if (!r) return; r.hidden = !S.regua; if (!S.regua) return; const { w, m } = W.medidas(), z = S.zoom / 100, cm = W.CMPX * z; let h = ''; const tot = Math.round(w / W.CMPX), a = m[3] / W.CMPX; for (let i = -Math.floor(a); i <= tot - a; i++) { h += `<i style="left:${(a + i) * cm}px">${i ? Math.abs(i) : ''}</i>`; } r.innerHTML = `<div class="rg" style="width:${w * z}px"><b style="left:${m[3] * z}px;right:${m[1] * z}px"></b>${h}</div>`; };

  // ---------- montar a página do tema ----------
  W.montar = () => {
    const D = W.D(), alvo = $('folhas'); W.R = null; W.pend = null; W.selObj = null;
    alvo.innerHTML = `<div id="envelope"></div><div class="folha"><div class="cab" contenteditable="false">${D.cab}</div><div class="corpo" contenteditable="true" spellcheck="false" lang="pt-BR">${D.corpo}</div><div class="notas"></div><div class="rod" contenteditable="false">${D.rod}</div><svg class="tinta"></svg></div><div id="etiquetas"></div>`;
    const nt = alvo.querySelector('.notas'); Object.entries(D.notas).forEach(([id, h]) => nt.append(W.notaEl(id, h)));
    alvo.querySelectorAll('.err').forEach((e) => { if (!e.dataset.o) e.dataset.o = e.textContent; });
    W.pintarTudo(); W.desenhaEnvelope(); W.desenhaEtiquetas(); W.layout(); W.comentarios();
  };
  W.notaEl = (id, h) => { const d = document.createElement('div'); d.className = 'nota'; d.dataset.id = id; d.innerHTML = `<span class="nn"></span><span class="nt" contenteditable="true" spellcheck="false">${h || ''}</span>`; return d; };
  const limpo = (e) => { const c = e.cloneNode(true); c.querySelectorAll('.pb').forEach((x) => { x.innerHTML = ''; x.removeAttribute('style'); }); c.querySelectorAll('.sel,.csel,.multi').forEach((x) => x.classList.remove('sel', 'csel', 'multi')); c.querySelectorAll('.alca').forEach((x) => x.remove()); c.querySelectorAll('.mf').forEach((x) => { x.textContent = '«' + x.dataset.f + '»'; }); return c.innerHTML; };
  W.captura = () => { const D = W.D(), f = document.querySelector('.folha'); D.corpo = limpo(W.corpo()); D.cab = limpo(f.querySelector(':scope > .cab')); D.rod = limpo(f.querySelector(':scope > .rod')); D.notas = {}; f.querySelectorAll('.nota').forEach((n) => { D.notas[n.dataset.id] = n.querySelector('.nt').innerHTML; }); };

  // ---------- desfazer, salvar e corrigir ----------
  const pilha = {}, refaz = {}; let tm = null;
  const caminho = () => { const r = W.R, c = W.corpo(); if (!r || !c.contains(r.startContainer)) return null; const v = [r.startOffset]; let n = r.startContainer; while (n !== c) { v.unshift([...n.parentNode.childNodes].indexOf(n)); n = n.parentNode; } return v; };
  const volta = (v) => { if (!v) return; let n = W.corpo(); const o = v[v.length - 1]; for (const i of v.slice(0, -1)) { if (!n.childNodes[i]) break; n = n.childNodes[i]; } try { W.caret(n, Math.min(o, n.nodeType === 3 ? n.length : n.childNodes.length)); } catch (e) { /* sem cursor */ } };
  const empilha = () => { const j = JSON.stringify(W.D()), p = pilha[S.id] = pilha[S.id] || []; if (!p.length || p[p.length - 1].j !== j) { p.push({ j, c: caminho() }); if (p.length > 80) p.shift(); refaz[S.id] = []; } };
  const fecha = () => { clearTimeout(tm); tm = null; if (!document.querySelector('.folha')) return; document.querySelectorAll('#folhas .err').forEach((e) => { if (e.textContent !== e.dataset.o) e.classList.remove('err'); }); W.captura(); empilha(); W.salvar(); W.avaliar(); };
  W.fechar = () => { if (tm) fecha(); };
  W.mudou = (dig) => { if (!dig) W.pintarTudo(); else { const p = W.par(); if (p) W.pintar(p); } W.layout(); if (W.estadoFaixa) W.estadoFaixa(); clearTimeout(tm); if (dig) tm = setTimeout(fecha, 350); else { fecha(); } };
  W.desfazer = () => { W.fechar(); const p = pilha[S.id] || []; if (p.length < 2) return W.aviso('Nada para desfazer.'); (refaz[S.id] = refaz[S.id] || []).push(p.pop()); aplica(p[p.length - 1]); };
  W.refazer = () => { const q = refaz[S.id] || []; if (!q.length) return W.aviso('Nada para refazer.'); const x = q.pop(); pilha[S.id].push(x); aplica(x); };
  const aplica = (x) => { S.docs[S.id] = JSON.parse(x.j); W.montar(); volta(x.c); W.salvar(); W.avaliar(); W.estadoFaixa(); };
  const chave = () => 'simulador-texto-aula' + S.aula;
  // Temas com dados pessoais (privado) ficam só no sessionStorage, que some quando o navegador é fechado: os computadores do laboratório são compartilhados.
  W.salvar = () => { const s = $('savestate'); try { const d = {}, pv = {}; W.AULAS[S.aula].temas.forEach((t) => { (t.privado ? pv : d)[t.id] = S.docs[t.id]; }); localStorage.setItem(chave(), JSON.stringify({ v: VERSAO, docs: d, nome: S.nome, id: S.id })); if (Object.keys(pv).length) sessionStorage.setItem(chave(), JSON.stringify({ v: VERSAO, docs: pv })); s.textContent = pv[S.id] ? '● Guardado só até fechar o navegador' : '● Salvo neste navegador'; s.classList.remove('fail'); } catch (e) { s.textContent = '● Não foi possível salvar'; s.classList.add('fail'); } };
  W.carregar = (aula) => {
    S.aula = aula; S.docs = {}; S.ini = {}; const A = W.AULAS[aula]; let salvo = null, priv = null;
    try { salvo = JSON.parse(localStorage.getItem(chave())); priv = JSON.parse(sessionStorage.getItem(chave())); } catch (e) { /* sem dados salvos */ }
    A.temas.forEach((t) => { S.ini[t.id] = W.ler(t.doc()); const g = t.privado ? priv : salvo; S.docs[t.id] = g && g.v === VERSAO && g.docs[t.id] ? g.docs[t.id] : t.doc(); if (t.orto && priv) W.orto.carregar(); });
    S.nome = (salvo && salvo.nome) || ''; return salvo && salvo.v === VERSAO ? salvo.id : null;
  };
  W.avaliarTema = (t) => { const T = W.ler(S.docs[t.id]); T.etqTexto = S.docs[t.id].etq && S.docs[t.id].etq.texto; t.exs.forEach((e) => { const antes = S.res[e.n], r = W.corrigir(e, T, S.ini[t.id]); S.res[e.n] = r; if (antes && antes[0] !== 'ok' && r[0] === 'ok' && W.parabens) W.parabens(e); }); };
  W.avaliar = () => { W.avaliarTema(W.tema()); if (W.painelStatus) W.painelStatus(); };
  W.recomecar = (id) => { const t = W.AULAS[S.aula].temas.find((x) => x.id === id); S.docs[id] = t.doc(); delete pilha[id]; delete refaz[id]; };
  W.recomecarAula = () => {
    const temas = W.AULAS[S.aula].temas;
    clearTimeout(tm); tm = null; S.id = 'ini'; // a tela aberta não pode regravar o documento antigo
    temas.forEach((t) => W.recomecar(t.id));
    S.nome = ''; S.res = {}; temas.forEach(W.avaliarTema);
    W.salvar();
  };
  W.iniPilha = () => { W.captura(); if (!(pilha[S.id] || []).length) empilha(); };

  // ---------- caneta (aba Desenhar) ----------
  W.caneta = null;
  W.desenhaTinta = () => { const s = document.querySelector('.tinta'); if (!s) return; s.classList.toggle('on', !!W.caneta); s.innerHTML = W.D().tinta.map((t, i) => `<path data-i="${i}" d="${t.d}" stroke="${t.c}" stroke-width="${t.w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${t.o || 1}"/>`).join(''); };
  document.addEventListener('pointerdown', (ev) => {
    if (!W.caneta || !ev.target.closest || !ev.target.closest('.tinta')) return; ev.preventDefault(); const s = document.querySelector('.tinta'), z = S.zoom / 100;
    const pt = (e) => { const b = s.getBoundingClientRect(); return [Math.round((e.clientX - b.left) / z), Math.round((e.clientY - b.top) / z)]; };
    if (W.caneta.borracha) { const i = ev.target.dataset && ev.target.dataset.i; if (i !== undefined) { W.D().tinta.splice(+i, 1); W.mudou(); } return; }
    const t = { d: 'M' + pt(ev).join(' '), c: W.caneta.c, w: W.caneta.w, o: W.caneta.o }; let n = 0; W.D().tinta.push(t); W.desenhaTinta();
    const mv = (e) => { t.d += 'L' + pt(e).join(' '); n++; s.lastChild.setAttribute('d', t.d); };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (n < 2) W.D().tinta.pop(); W.mudou(); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });
})();
