/* Modelo do documento: a mesma estrutura descreve o que está no simulador e o que está num .docx.
   A correção dos exercícios roda sempre sobre este modelo, por isso vale igual nos dois. */
(function () {
  'use strict';
  const W = window.W = window.W || {};

  // Estilos de fábrica (nomes do Word em português). size em pt; ln = espaçamento entre linhas; sb/sa = antes/depois em pt.
  W.ESTILOS = {
    Normal:     { nome: 'Normal',        id: 'Normal',   en: 'normal',    font: 'Calibri', size: 11, color: '000000', ln: 1.08, sb: 0, sa: 8 },
    SemEspaco:  { nome: 'Sem Espaçamento', id: 'NoSpacing', en: 'no spacing', font: 'Calibri', size: 11, color: '000000', ln: 1, sb: 0, sa: 0 },
    Titulo1:    { nome: 'Título 1',      id: 'Heading1', en: 'heading 1', font: 'Calibri Light', size: 16, color: '2F5496', ln: 1.08, sb: 12, sa: 0, nivel: 1 },
    Titulo2:    { nome: 'Título 2',      id: 'Heading2', en: 'heading 2', font: 'Calibri Light', size: 13, color: '2F5496', ln: 1.08, sb: 2, sa: 0, nivel: 2 },
    Titulo3:    { nome: 'Título 3',      id: 'Heading3', en: 'heading 3', font: 'Calibri Light', size: 12, color: '1F3763', ln: 1.08, sb: 2, sa: 0, nivel: 3 },
    Titulo:     { nome: 'Título',        id: 'Title',    en: 'title',     font: 'Calibri Light', size: 28, color: '000000', ln: 1, sb: 0, sa: 0 },
    Subtitulo:  { nome: 'Subtítulo',     id: 'Subtitle', en: 'subtitle',  font: 'Calibri', size: 11, color: '5A5A5A', ln: 1.08, sb: 0, sa: 8 },
    Citacao:    { nome: 'Citação',       id: 'Quote',    en: 'quote',     font: 'Calibri', size: 11, color: '404040', i: true, al: 'center', ln: 1.08, sb: 10, sa: 8 },
    Legenda:    { nome: 'Legenda',       id: 'Caption',  en: 'caption',   font: 'Calibri', size: 9, color: '44546A', i: true, ln: 1, sb: 0, sa: 10 },
  };
  W.estilo = (st, est) => Object.assign({}, W.ESTILOS[st] || W.ESTILOS.Normal, est && est[st]);

  W.norm = (s) => String(s == null ? '' : s).replace(/[\u00a0\u200b\ufeff]/g, (c) => (c === '\u00a0' ? ' ' : '')).replace(/\s+/g, ' ').trim();
  W.simples = (s) => W.norm(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  W.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  W.hex = (c) => {
    if (!c) return null;
    const m = String(c).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (m) return [1, 2, 3].map((i) => (+m[i]).toString(16).padStart(2, '0')).join('').toUpperCase();
    const h = String(c).replace('#', '');
    return /^[0-9a-f]{6}$/i.test(h) ? h.toUpperCase() : null;
  };

  // Documento vazio de um tema. pg.m = margens em cm [cima, direita, baixo, esquerda] (padrão "Normal" do Word em português).
  W.docNovo = (corpo) => ({
    corpo, cab: '<p><br></p>', rod: '<p><br></p>', notas: {}, com: {},
    pg: { ori: 'retrato', m: [2.5, 3, 2.5, 3], cols: 1, tam: 'A4', borda: null, cor: null, wm: null },
    env: null, etq: null, mala: null, tinta: [], est: {}, zoom: 0,
  });

  // ---------- DOM -> árvore ----------
  const DIR = (el, d) => {
    const s = el.style; d = Object.assign({}, d);
    if (s.fontWeight) d.b = s.fontWeight === 'bold' || +s.fontWeight >= 600;
    if (s.fontStyle) d.i = s.fontStyle === 'italic';
    const td = s.textDecorationLine || s.textDecoration;
    if (td) { d.u = /underline/.test(td); d.s = /line-through/.test(td); }
    if (s.color) d.color = W.hex(s.color);
    if (s.backgroundColor) d.hl = s.backgroundColor === 'transparent' ? null : W.hex(s.backgroundColor);
    if (s.fontSize) d.size = parseFloat(s.fontSize);
    if (s.fontFamily) d.font = s.fontFamily.split(',')[0].replace(/["']/g, '');
    return d;
  };
  function runs(el, d, out) {
    for (const n of el.childNodes) {
      if (n.nodeType === 3) { const t = n.nodeValue.replace(/\u200b/g, ''); if (t) out.push(Object.assign({}, d, { t })); continue; }
      if (n.nodeType !== 1) continue;
      const c = n.classList;
      if (n.tagName === 'BR') { if (n.nextSibling) out.push({ br: 1, t: '' }); continue; }
      const e = DIR(n, d);
      if (c.contains('fnr')) out.push(Object.assign(e, { t: '', fn: n.dataset.id }));
      else if (c.contains('mf')) out.push(Object.assign(e, { t: '«' + n.dataset.f + '»', mf: n.dataset.f }));
      else if (c.contains('seq')) out.push(Object.assign(e, { t: n.textContent, seq: n.dataset.s }));
      else if (c.contains('pgn')) out.push(Object.assign(e, { t: '1', pgn: 1 }));
      else if (c.contains('img')) { const im = n.querySelector('img'); out.push({ t: '', img: { src: im.getAttribute('src'), w: +n.dataset.w, h: +n.dataset.h, alt: im.alt } }); }
      else {
        if (n.tagName === 'A') { e.link = n.getAttribute('href'); }
        if (c.contains('cmt')) e.cm = n.dataset.cid;
        runs(n, e, out);
      }
    }
    return out;
  }
  const num = (v) => (v === undefined || v === '' ? undefined : +v);
  function blocos(el) {
    const out = [];
    for (const n of el.children) {
      const c = n.classList;
      if (n.tagName === 'P') {
        const s = n.dataset;
        out.push({ k: 'p', st: s.st || 'Normal', al: s.al, li: s.li || null, ln: num(s.ln), sb: num(s.sb), sa: num(s.sa), il: num(s.il), pl: num(s.pl), runs: runs(n, {}, []) });
      } else if (n.tagName === 'TABLE') {
        const rows = [...n.rows].map((r) => [...r.cells].map((td) => ({ blocks: blocos(td), bg: W.hex(td.style.backgroundColor), cs: td.colSpan, rs: td.rowSpan })));
        out.push({ k: 't', ts: n.dataset.ts || 'Grade', rows, cols: [...n.querySelectorAll('col')].map((x) => parseFloat(x.style.width) || 0) });
      } else if (c.contains('pb')) out.push({ k: 'pb' });
      else if (c.contains('sumario')) out.push({ k: 'toc', linhas: [...n.querySelectorAll('.sl')].map((l) => ({ t: l.dataset.t, n: +l.dataset.n, p: l.dataset.p })) });
      else if (c.contains('tbx')) out.push({ k: 'tbx', fill: n.dataset.fill || 'FFFFFF', lado: n.dataset.lado || 'right', w: +n.dataset.w || 200, blocks: blocos(n.querySelector('.tbx-in')) });
      else out.push(...blocos(n));
    }
    return out;
  }
  W.htmlEl = (h) => { const t = document.createElement('template'); t.innerHTML = '<div>' + h + '</div>'; return t.content.firstChild; };
  // Lê o documento salvo de um tema (texto HTML + configurações) e devolve o modelo pronto para correção.
  W.ler = (D) => W.derivar({
    blocks: blocos(W.htmlEl(D.corpo)), cab: blocos(W.htmlEl(D.cab)), rod: blocos(W.htmlEl(D.rod)),
    notas: Object.fromEntries(Object.entries(D.notas).map(([k, v]) => [k, W.norm(W.htmlEl(v).textContent)])), com: D.com,
    pg: D.pg, est: D.est, env: D.env, etq: !!D.etq, mala: D.mala ? { tipo: D.mala.tipo, lista: !!D.mala.lista, fim: !!D.mala.fim } : null,
    tinta: D.tinta.length, zoom: D.zoom, ign: D.ign || [],
  });

  // ---------- árvore -> visão para a correção ----------
  W.derivar = (T) => {
    T.pars = []; T.tabs = []; T.tbx = []; T.toc = null; T.quebras = []; T.imgs = 0; T.campos = []; T.refs = [];
    const anda = (bs, onde) => bs.forEach((b, i) => {
      if (b.k === 'p') {
        b.texto = b.runs.map((r) => r.t).join('');
        b.nt = W.norm(b.texto); b.onde = onde; b.quebraAntes = !!(T._pb && onde === 'corpo');
        if (b.nt && onde === 'corpo') T._pb = false;
        T.pars.push(b);
        let ac = '';
        for (const r of b.runs) {
          if (r.img) T.imgs++;
          if (r.mf) T.campos.push(r.mf);
          if (r.fn) T.refs.push({ id: r.fn, antes: W.norm(ac), texto: T.notas[r.fn] || '' });
          ac += r.t;
        }
      } else if (b.k === 't') { b.i = T.pars.length; T.tabs.push(b); b.rows.forEach((r) => r.forEach((c) => { anda(c.blocks, 'tabela'); c.t = W.norm(c.blocks.map((x) => x.texto || '').join(' ')); })); b.fim = T.pars.length; }
      else if (b.k === 'pb') { T._pb = true; }
      else if (b.k === 'toc') T.toc = b.linhas.map((l) => W.norm(l.t)).join(' | ');
      else if (b.k === 'tbx') { anda(b.blocks, 'caixa'); T.tbx.push({ t: W.norm(b.blocks.map((x) => x.texto || '').join(' ')), fill: b.fill }); }
    });
    anda(T.blocks, 'corpo');
    const faixa = (bs) => { bs.forEach((b) => { if (b.k === 'p') { b.texto = b.runs.map((r) => r.t).join(''); b.nt = W.norm(b.texto); } }); const ps = bs.filter((b) => b.k === 'p'); return { t: W.norm(ps.map((b) => b.runs.filter((r) => !r.pgn).map((r) => r.t).join('')).join(' ')), pgn: ps.some((b) => b.runs.some((r) => r.pgn)), al: (ps.find((b) => b.nt) || {}).al || 'left', ps }; };
    T.cabecalho = faixa(T.cab); T.rodape = faixa(T.rod);

    // Consultas usadas pelos exercícios
    T.p = (txt) => T.pars.find((p) => p.nt.includes(txt)) || null;             // parágrafo que contém o texto
    T.al = (txt) => { const p = T.p(txt); return p && (p.al || W.estilo(p.st, T.est).al || 'left'); };
    T.st = (txt) => { const p = T.p(txt); return p && p.st; };
    T.ln = (txt) => { const p = T.p(txt); return p && Math.round((p.ln === undefined ? W.estilo(p.st, T.est).ln : p.ln) * 100) / 100; };
    // Formatação de um trecho: devolve o valor se for igual no trecho inteiro, ou 'misto'
    T.fmt = (txt, prop) => {
      const p = T.p(txt); if (!p) return null;
      const base = W.estilo(p.st, T.est); let full = ''; const own = [];
      p.runs.forEach((r) => { for (const ch of r.t) { const c = ch === '\u00a0' ? ' ' : ch; if (c === ' ' && full.endsWith(' ')) continue; full += c; own.push(r); } });
      const at = full.indexOf(txt); if (at < 0) return null;
      const val = (r) => { const v = r[prop] !== undefined ? r[prop] : base[prop]; return v === undefined ? (prop === 'link' ? null : false) : v; };
      const vs = new Set(own.slice(at, at + txt.length).filter((_, i) => txt[i] !== ' ').map(val));
      return vs.size === 1 ? [...vs][0] : 'misto';
    };
    return T;
  };

  // ---------- correção ----------
  // Resultado: ['pend'] · ['ok'] · ['err', dica]. "Pendente" = nada mudou em relação ao documento inicial.
  W.corrigir = (ex, T, T0) => {
    let v, v0;
    try { v = ex.v(T); } catch (e) { v = null; }
    try { if (ex.ok(v)) return ['ok']; } catch (e) { /* conta como errado */ }
    try { v0 = ex.v(T0); } catch (e) { v0 = null; }
    if (JSON.stringify(v) === JSON.stringify(v0)) return ['pend'];
    try { if (ex.pend && ex.pend(v)) return ['pend']; } catch (e) { /* segue */ } // mudou por causa de outro exercício
    return ['err', typeof ex.dica === 'function' ? ex.dica(v) : ex.dica];
  };
  W.STATUS = { pend: '⏳ Pendente', ok: '✅ Correto!', err: '❌ ', manual: '✋ O professor confere' };
  W.statusTxt = (r) => (r[0] === 'err' ? '❌ ' + r[1] : W.STATUS[r[0]]);
})();
