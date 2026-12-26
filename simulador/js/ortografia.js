/* Verificação ortográfica da página de currículo. Roda inteira no navegador: o texto do aluno não sai do computador.
   Dicionário: VERO 3.2 (formato Hunspell), carregado só quando um tema com `orto` é aberto. */
(function () {
  'use strict';
  const W = window.W;
  const O = W.orto = { estado: '' }; // '' | 'carregando' | 'pronto' | 'falhou'
  const L = '[\\p{L}\\p{M}]', PALAVRA = new RegExp(`${L}+(?:[-'’]${L}+)*`, 'gu');

  // ---------- dicionário ----------
  const dic = new Map(), suf = new Map(), pre = new Map(); let maxS = 0, maxP = 0;
  const le = (aff, d) => {
    d.split('\n').slice(1).forEach((l) => { l = l.trim(); if (!l) return; const i = l.indexOf('/'), w = i < 0 ? l : l.slice(0, i); dic.set(w, (dic.get(w) || '') + (i < 0 ? '' : l.slice(i + 1))); });
    const cruza = {};
    aff.split('\n').forEach((l) => {
      const m = l.trim().split(/\s+/); if (m[0] !== 'SFX' && m[0] !== 'PFX') return;
      if (m.length === 4) { cruza[m[0] + m[1]] = m[2] === 'Y'; return; }
      const s = m[0] === 'SFX', a = m[3].split('/')[0].replace(/^0$/, ''), M = s ? suf : pre;
      if (!M.has(a)) M.set(a, []);
      M.get(a).push({ f: m[1], tira: m[2] === '0' ? '' : m[2], c: !m[4] || m[4] === '.' ? null : new RegExp(s ? m[4] + '$' : '^' + m[4]), x: cruza[m[0] + m[1]] });
      if (s) maxS = Math.max(maxS, a.length); else maxP = Math.max(maxP, a.length);
    });
  };
  const raiz = (w, fp) => { // w existe no dicionário (com o prefixo fp, se houver), direto ou com um sufixo?
    const g = dic.get(w); if (g !== undefined && (!fp || g.includes(fp))) return true;
    for (let i = Math.min(maxS, w.length - 1); i >= 0; i--) {
      const R = suf.get(w.slice(w.length - i)); if (!R) continue; const b = w.slice(0, w.length - i);
      for (const r of R) { if (fp && !r.x) continue; const k = b + r.tira, h = dic.get(k); if (h && h.includes(r.f) && (!fp || h.includes(fp)) && (!r.c || r.c.test(k))) return true; }
    }
    return false;
  };
  const tem = (w) => {
    if (raiz(w)) return true;
    for (let i = Math.min(maxP, w.length - 2); i > 0; i--) {
      const R = pre.get(w.slice(0, i)); if (!R) continue; const b = w.slice(i);
      for (const r of R) { const k = r.tira + b; if ((!r.c || r.c.test(k)) && raiz(k, r.x ? r.f : '') && (r.x || (dic.get(k) || '').includes(r.f))) return true; }
    }
    return false;
  };
  O.carregar = () => O.p || (O.estado = 'carregando', O.p = Promise.all(['aff', 'dic'].map((k) => fetch(`vendor/dicionario-pt/pt_BR.${k}.txt`).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })))
    .then(([a, d]) => { le(a, d); O.estado = 'pronto'; }).catch((e) => { console.error(e); O.estado = 'falhou'; O.p = null; }).then(() => { const S = W.S; W.AULAS[S.aula].temas.filter((t) => t.orto).forEach(W.avaliarTema); if (W.painelStatus) W.painelStatus(); O.pinta(); }));

  // Palavras de uso comum em currículo que o dicionário não traz
  const EXTRA = new Set('através intermediário intermediária intermediários intermediárias online offline internet office feedback delivery freelancer freelance designer design home web app apps blog hardware mouse backup layout marketing telemarketing networking autocad photoshop tablet ctrl alt tab backspace help desk checklist coworking e-commerce call center buffet pet food truck fast'.split(' '));
  // Formas que o dicionário aceita (ou não sabe corrigir), mas que num currículo são erro
  const TROCA = { menas: 'menos', experiencia: 'experiência', referencia: 'referência', influencia: 'influência', estagio: 'estágio', serie: 'série', inicio: 'início', negocio: 'negócio', copia: 'cópia', oficio: 'ofício', concerteza: 'com certeza', derrepente: 'de repente', apartir: 'a partir', vc: 'você', vcs: 'vocês', pq: 'porque', tb: 'também', tbm: 'também', mto: 'muito', mt: 'muito', q: 'que', oq: 'o que', eh: 'é', nao: 'não', ta: 'está', to: 'estou', pra: 'para', pro: 'para o', blz: 'beleza', obg: 'obrigado', hj: 'hoje', dps: 'depois', msm: 'mesmo', cmg: 'comigo', word: 'Word', excel: 'Excel', powerpoint: 'PowerPoint', windows: 'Windows', google: 'Google', canva: 'Canva', whatsapp: 'WhatsApp', instagram: 'Instagram', facebook: 'Facebook' };
  const NOMES = new Set('word excel powerpoint outlook windows google canva whatsapp instagram facebook youtube tiktok linkedin photoshop android python java javascript html css github corel libreoffice wps'.split(' '));

  const boa = (w, frase) => { // frase = a palavra abre uma frase (a maiúscula não prova que é nome próprio)
    const m = w.toLowerCase(), cap = w[0] !== m[0];
    if (EXTRA.has(m) || tem(w) || (cap && (NOMES.has(m) || tem(m)))) return true;
    if (w.length > 1 && w === w.toUpperCase()) return w.length <= 7; // sigla
    return cap && !frase; // nome próprio
  };
  // Lista os problemas de um texto: [{ i, f, w, tipo, sug }]
  O.pula = /^(Cidade e estado|E-mail|Telefone):/; // linhas com regra própria
  O.erros = (t, ign) => {
    if (O.estado !== 'pronto') return [];
    const out = [], fora = []; let m, ant = null; // fora = trechos que não são texto corrido
    const re = /\[[^\]]*\]|\S+@\S+|(?:https?:\/\/|www\.)\S+/g; while ((m = re.exec(t))) fora.push([m.index, m.index + m[0].length]);
    const livre = (i) => !fora.some(([a, b]) => i >= a && i < b);
    PALAVRA.lastIndex = 0;
    while ((m = PALAVRA.exec(t))) {
      const w = m[0].normalize('NFC'), i = m.index, f = i + m[0].length, min = w.toLowerCase(); if (!livre(i)) { ant = null; continue; }
      if (/\d/.test(t[i - 1] || '') || /[\dªº]/.test(t[f] || '')) { ant = null; continue; } // 14h, 3D
      const frase = /(^|[.!?:•]\s*)$/.test(t.slice(0, i));
      if (ant && ant.min === min && /^\s+$/.test(t.slice(ant.f, i))) out.push({ i, f, w, tipo: 'rep', sug: [] });
      else if (Object.prototype.hasOwnProperty.call(TROCA, min) && (w === min || !/^[A-Z]/.test(TROCA[min]))) out.push({ i, f, w, tipo: 'troca', sug: [w[0] !== min[0] ? TROCA[min][0].toUpperCase() + TROCA[min].slice(1) : TROCA[min]] });
      else if (!(ign || []).includes(min) && !(boa(w, frase) || (w.includes('-') && w.split('-').every((q) => q.length < 3 || boa(q, false))))) out.push({ i, f, w, tipo: 'dic' });
      ant = { min, f };
    }
    const pt = /[ \u00a0]+(?=[,.;:!?](?:\s|$))|[,;!?](?=\p{L})/gu; while ((m = pt.exec(t))) if (livre(m.index)) out.push({ i: m.index, f: m.index + m[0].length, w: m[0], tipo: 'esp', sug: [/\s/.test(m[0]) ? '' : m[0] + ' '] });
    return out.sort((a, b) => a.i - b.i);
  };
  // Sugestões: letras trocadas, faltando, sobrando ou sem acento, a no máximo uma mudança (ou só acentos)
  O.sugere = (w) => {
    const m = w.toLowerCase(), cap = w[0] !== m[0], out = new Set(), AC = { a: 'áàãâ', e: 'éê', i: 'í', o: 'óõô', u: 'úü', c: 'ç' }, LET = 'abcdefghijlmnopqrstuvxzkwyáãâéêíóõôúç';
    const poe = (x) => { if (out.size < 5 && x !== m && (EXTRA.has(x) || tem(x))) out.add(x); };
    const ace = [m]; for (let i = 0; i < m.length; i++) for (const s of [...ace]) if (AC[s[i]] && ace.length < 400) for (const c of AC[s[i]]) ace.push(s.slice(0, i) + c + s.slice(i + 1));
    ace.forEach(poe);
    for (const [a, b] of [['ss', 'ç'], ['ç', 'ss'], ['ss', 'c'], ['s', 'z'], ['z', 's'], ['x', 'ch'], ['ch', 'x'], ['g', 'j'], ['j', 'g'], ['são', 'ção'], ['ssão', 'ção'], ['sç', 'ss'], ['xs', 'xc']]) for (let i = m.indexOf(a); i >= 0; i = m.indexOf(a, i + 1)) poe(m.slice(0, i) + b + m.slice(i + a.length));
    const um = (s, f) => { for (let i = 0; i <= s.length; i++) { const a = s.slice(0, i), b = s.slice(i); if (b[1]) f(a + b[1] + b[0] + b.slice(2)); if (b) { f(a + b.slice(1)); for (const c of LET) f(a + c + b.slice(1)); } for (const c of LET) f(a + c + b); } };
    if (out.size < 3) um(m, poe);
    if (!out.size) for (const s of ace.slice(1, 40)) um(s, poe);
    return [...out].slice(0, 5).map((x) => (cap ? x[0].toUpperCase() + x.slice(1) : x));
  };

  // ---------- marcas na página (sem mexer no documento) ----------
  const HL = window.CSS && CSS.highlights && window.Highlight; O.lista = [];
  const alcance = (p) => { const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), nos = []; let t = ''; while (w.nextNode()) { nos.push([w.currentNode, t.length]); t += w.currentNode.data; } const at = (o, fim) => { for (let k = nos.length - 1; k >= 0; k--) if (fim ? o > nos[k][1] : o >= nos[k][1]) return [nos[k][0], o - nos[k][1]]; return [nos[0][0], 0]; }; return { t, faz: (i, f) => { const r = document.createRange(); r.setStart(...at(i)); r.setEnd(...at(f, true)); return r; } }; };
  const naPagina = () => { const te = W.tema(), c = W.corpo(); return te && te.orto && c ? [...c.querySelectorAll('p')].filter((p) => p.textContent) : []; };
  O.pinta = () => {
    O.lista = []; if (HL) { CSS.highlights.delete('orto'); CSS.highlights.delete('campo'); } const ps = naPagina(); if (!ps.length) return; const campos = [];
    ps.forEach((p, n) => { const a = alcance(p); let m; const re = /\[[^\]]*\]/g; while ((m = re.exec(a.t))) campos.push(a.faz(m.index, m.index + m[0].length)); if (n && !W.orto.pula.test(a.t)) O.erros(a.t, W.D().ign).forEach((e) => { e.r = a.faz(e.i, e.f); O.lista.push(e); }); });
    if (!HL) return;
    const cur = W.R && W.R.collapsed ? W.R : null, dentro = (r) => cur && r.endContainer === cur.startContainer && r.endOffset === cur.startOffset; // a palavra que está sendo digitada espera
    CSS.highlights.set('orto', new Highlight(...O.lista.filter((e) => e.tipo !== 'dic' || !dentro(e.r)).map((e) => e.r))); CSS.highlights.set('campo', new Highlight(...campos));
  };
  O.em = (x, y) => { let n, o; if (document.caretPositionFromPoint) { const c = document.caretPositionFromPoint(x, y); if (!c) return null; n = c.offsetNode; o = c.offset; } else if (document.caretRangeFromPoint) { const c = document.caretRangeFromPoint(x, y); if (!c) return null; n = c.startContainer; o = c.startOffset; } return O.lista.find((e) => { try { return e.r.isPointInRange(n, o); } catch (z) { return false; } }) || null; };
  O.sug = (e) => e.sug || (e.sug = O.sugere(e.w));
  O.troca = (e, por) => { W.sel(e.r); W.apagaSel(); if (por) W.texto(por); W.mudou(); };
  O.ignora = (e) => { const D = W.D(); D.ign = [...new Set([...(D.ign || []), e.w.toLowerCase()])]; W.mudou(); };

  // ---------- campos do modelo: um clique ou Tab seleciona o [campo] inteiro ----------
  document.addEventListener('mouseup', (ev) => {
    const te = W.tema && W.S.id && W.tema(); if (ev.button || !te || !te.campos || !ev.target.closest || !ev.target.closest('.corpo')) return;
    setTimeout(() => {
      const r = W.R, p = r && r.collapsed && W.par(); if (!p || !p.textContent) return; const a = alcance(p), q = document.createRange(); q.selectNodeContents(p); q.setEnd(r.startContainer, r.startOffset);
      const o = q.toString().length, re = /\[[^\]]*\]/g; let m; while ((m = re.exec(a.t))) if (o >= m.index && o <= m.index + m[0].length) return W.sel(a.faz(m.index, m.index + m[0].length));
    }, 0);
  });
  O.proximo = () => { // Tab: vai para o próximo campo por preencher
    const te = W.tema(); if (!te || !te.campos || !W.R) return false; const L2 = []; naPagina().forEach((p) => { const a = alcance(p), re = /\[[^\]]*\]/g; let m; while ((m = re.exec(a.t))) L2.push(a.faz(m.index, m.index + m[0].length)); });
    if (!L2.length) return false; const q = L2.find((r) => r.compareBoundaryPoints(Range.START_TO_START, W.R) >= (W.R.collapsed ? 0 : 1)) || L2[0]; W.sel(q); W.par().scrollIntoView({ block: 'nearest' }); return true;
  };
  document.addEventListener('selectionchange', () => { if (O.estado === 'pronto' && O.lista.length) { clearTimeout(O.tm); O.tm = setTimeout(O.pinta, 120); } });
})();
