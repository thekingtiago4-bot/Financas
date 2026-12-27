/* Finanças. · núcleo: regras puras (datas, dinheiro em CENTAVOS, conta do mês, juntar dois celulares, trazer dados antigos).
   Não mexe na tela. Funciona no navegador (window.FN.N) e no Node (require) para os testes.
   Tudo é "ficha" num mapa só: R[id] = { id, t: tipo, u: hora da última mudança, x: 1 quando apagada, ... }.
   Tipos: ent (entrada) · casa · div (diversos) · emp (empréstimo) · card (cartão) · comp (compra no cartão)
          o (valor só daquele mês) · f (valor daquele mês em diante) · g (guardado no mês) · p (pessoa) · ate (último mês criado) */
(function (raiz) {
  const N = {};
  N.MES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  N.CATS = ['Alimentação', 'Lazer', 'Necessário', 'Roupa', 'Compras', 'Saúde', 'Outros'];
  N.LISTAS = ['ent', 'casa', 'div', 'emp'];

  /* ---------- datas (mês = "AAAA-MM") ---------- */
  N.mk = (y, m) => y + '-' + String(m).padStart(2, '0');
  N.ym = k => k.split('-').map(Number);
  N.addM = (k, n) => { const [y, m] = N.ym(k), t = y * 12 + m - 1 + n; return N.mk(Math.floor(t / 12), t % 12 + 1); };
  N.diffM = (a, b) => { const [y1, m1] = N.ym(a), [y2, m2] = N.ym(b); return (y2 - y1) * 12 + m2 - m1; };
  N.dias = k => { const [y, m] = N.ym(k); return new Date(y, m, 0).getDate(); };
  N.hojeK = (d = new Date()) => N.mk(d.getFullYear(), d.getMonth() + 1);
  N.validoK = k => typeof k === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(k);
  N.nome = k => N.MES[N.ym(k)[1] - 1];
  N.titulo = k => N.nome(k) + ' ' + N.ym(k)[0];
  N.baixo = k => N.nome(k).toLowerCase();

  /* ---------- dinheiro: sempre centavos inteiros ---------- */
  N.brl = c => (c < 0 ? '− ' : '') + 'R$ ' + String(Math.floor(Math.abs(c) / 100)).replace(/\B(?=(\d{3})+$)/g, '.') + ',' + String(Math.abs(c) % 100).padStart(2, '0');
  N.digitos = s => parseInt(String(s).replace(/\D/g, '').slice(-10) || '0', 10);
  N.soma = (l, f = x => x) => l.reduce((s, x) => s + (f(x) || 0), 0);
  N.uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
  N.norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

  /* ---------- primeira abertura: só nomes, nenhum valor. Ids fixos e u=1: dois celulares novos não duplicam ---------- */
  N.novo = k => {
    const R = {}, por = (id, t, n, i) => { R[id] = { id, t, n, v: 0, ini: k, rec: 1, c: i, u: 1 }; };
    ['Tiago', 'Sthéfani'].forEach((n, i) => { R['p:' + i] = { id: 'p:' + i, t: 'p', n, v: 0, u: 1 }; por('d:sal' + i, 'ent', 'Salário ' + n, i); R['d:card' + i] = { id: 'd:card' + i, t: 'card', n: 'Cartão ' + n, c: i, u: 1 }; });
    ['Aluguel', 'Mercado', 'Luz', 'Água', 'Internet'].forEach((n, i) => por('d:casa' + i, 'casa', n, i));
    return R;
  };

  /* ---------- itens que aparecem num mês ---------- */
  const vivos = (R, t) => Object.values(R).filter(x => x.t === t && !x.x).sort((a, b) => (a.c || 0) - (b.c || 0) || (a.id < b.id ? -1 : 1));
  N.vivos = vivos;
  const viva = r => r && !r.x ? r : null;
  N.itens = (R, t, k) => {
    const daqui = {}; vivos(R, 'f').forEach(f => { if (f.m <= k && (!daqui[f.i] || daqui[f.i].m < f.m)) daqui[f.i] = f; });
    return vivos(R, t).map(it => {
      if (k < it.ini || (it.fim && k > it.fim)) return null;
      if (!it.rec && !it.tot && k !== it.ini) return null;
      const par = it.tot ? (it.p0 || 1) + N.diffM(it.ini, k) : 0;
      if (it.tot && par > it.tot) return null;
      const o = viva(R['o:' + it.id + ':' + k]);
      if (o && o.oc) return null;
      return { it, id: it.id, n: it.n, v: o && o.v != null ? o.v : daqui[it.id] ? daqui[it.id].v : it.v, par, tot: it.tot || 0, folha: !!it.folha, so: !!(o && o.v != null) };
    }).filter(Boolean);
  };
  /* parcela j (1..tot): a soma das parcelas dá sempre o valor exato da compra */
  N.valParcela = (v, tot, j) => { const b = Math.floor(v / tot); return b + (j <= v - b * tot ? 1 : 0); };
  N.compras = (R, k, card) => vivos(R, 'comp').filter(x => (!card || x.card === card) && viva(R[x.card])).map(x => {
    const j = N.diffM(x.ini, k) + 1; return j < 1 || j > x.tot ? null : { x, id: x.id, n: x.n, d: x.d, cat: x.cat, card: x.card, j, tot: x.tot, v: N.valParcela(x.v, x.tot, j) };
  }).filter(Boolean).sort((a, b) => b.d - a.d || (b.x.c || 0) - (a.x.c || 0));

  /* ---------- a conta do mês ---------- */
  N.guardou = (R, k, p) => (viva(R['g:' + k + ':' + p]) || { v: 0 }).v;
  N.saldo = (R, k, p) => ((R['p:' + p] || {}).v || 0) + N.soma(vivos(R, 'g').filter(g => g.p === p && g.m <= k), g => g.v);
  N.calc = (R, k) => {
    const L = {}, T = {};
    N.LISTAS.forEach(t => { L[t] = N.itens(R, t, k); T[t] = N.soma(L[t].filter(x => !x.folha), x => x.v); });
    L.comp = N.compras(R, k); T.card = N.soma(L.comp, x => x.v);
    const saiu = T.casa + T.card + T.div + T.emp, sobra = T.ent - saiu, g = [0, 1].map(p => N.guardou(R, k, p)), ac = [0, 1].map(p => N.saldo(R, k, p));
    return { L, T, entrou: T.ent, saiu, sobra, g, gj: g[0] + g[1], ac, acj: ac[0] + ac[1], livre: sobra - g[0] - g[1] };
  };
  N.porTipo = l => { const o = {}; l.forEach(x => { o[x.cat] = (o[x.cat] || 0) + x.v; }); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  N.parcelado = (R, k) => N.soma(N.compras(R, k).filter(x => x.tot > 1), x => x.v);
  /* primeiro mês com alguma coisa: os gráficos não mostram meses de antes do app */
  N.primeiroMes = R => Object.values(R).filter(x => !x.x && (x.t === 'g' ? x.v : x.ini)).map(x => x.t === 'g' ? x.m : x.ini).sort()[0] || N.hojeK();
  N.ultimos = (R, k, n) => { const p = N.primeiroMes(R), l = []; for (let i = n - 1; i >= 0; i--) { const m = N.addM(k, -i); if (m >= p || m === k) l.push(m); } return l; };

  /* ---------- mudanças: devolvem as fichas a gravar ---------- */
  N.mudaValor = (R, it, k, v, soEste) => {
    const id = 'o:' + it.id + ':' + k, sai = [];
    if (soEste) return [{ id, t: 'o', i: it.id, m: k, v }];
    if (viva(R[id])) sai.push(Object.assign({}, R[id], { x: 1 }));
    const inteiro = !it.rec || it.tot;
    vivos(R, 'f').filter(f => f.i === it.id && (inteiro || f.m > k || k <= it.ini)).forEach(f => sai.push(Object.assign({}, f, { x: 1 })));
    if (inteiro || k <= it.ini) sai.push(Object.assign({}, it, { v }));
    else sai.push({ id: 'f:' + it.id + ':' + k, t: 'f', i: it.id, m: k, v });
    return sai;
  };
  N.tira = (R, it, k, soEste) => soEste ? [{ id: 'o:' + it.id + ':' + k, t: 'o', i: it.id, m: k, oc: 1 }]
    : k <= it.ini ? [Object.assign({}, it, { x: 1 })] : [Object.assign({}, it, { fim: N.addM(k, -1) })];
  N.tiraCartao = (R, c) => [Object.assign({}, c, { x: 1 })].concat(vivos(R, 'comp').filter(x => x.card === c.id).map(x => Object.assign({}, x, { x: 1 })));

  /* ---------- dois celulares: em cada ficha vale a mudança mais nova. A ordem não importa, o resultado é o mesmo ---------- */
  const texto = o => JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]));
  N.vence = (a, b) => !b ? a : !a ? b : a.u !== b.u ? (a.u > b.u ? a : b) : (texto(a) >= texto(b) ? a : b);
  N.junta = (A, B) => { const S = {}; new Set(Object.keys(A).concat(Object.keys(B))).forEach(id => { S[id] = N.vence(A[id], B[id]); }); return S; };
  N.igual = (A, B) => { const a = Object.keys(A); return a.length === Object.keys(B).length && a.every(id => B[id] && (A[id] === B[id] || texto(A[id]) === texto(B[id]))); };
  /* só passa o que tem forma certa (arquivo restaurado, nuvem) */
  N.limpa = R => {
    if (!R || typeof R !== 'object' || Array.isArray(R)) throw new Error('dados fora do formato');
    const S = {}, int = v => Number.isSafeInteger(v);
    Object.entries(R).forEach(([id, r]) => {
      if (!r || typeof r !== 'object' || r.id !== id || id === '__proto__' || !int(r.u) || typeof r.t !== 'string') return;
      if ('v' in r && r.v != null && !int(r.v)) return;
      if (['ini', 'fim', 'm'].some(c => r[c] && !N.validoK(r[c]))) return;
      if (['tot', 'p0', 'd', 'c'].some(c => c in r && !int(r[c]))) return;
      if (!r.x && ['ent', 'casa', 'div', 'emp', 'comp'].includes(r.t) && !(int(r.v) && r.ini)) return;
      if (!r.x && r.t === 'comp' && !(r.tot >= 1 && r.card)) return;
      if (!r.x && ['g', 'f'].includes(r.t) && !(int(r.v) && r.m)) return;
      const c = Object.assign({}, r); if ('n' in c) c.n = String(c.n).slice(0, 80); if ('cat' in c && !N.CATS.includes(c.cat)) c.cat = 'Outros';
      S[id] = c;
    });
    return S;
  };

  /* ---------- traz os dados do Finanças antigo (v0.3) ---------- */
  N.doAntigo = (D, hoje) => {
    const R = {}, ks = Object.keys(D.meses || {}).filter(N.validoK).sort(), u = 2;
    if (!ks.length) return null;
    const ini0 = ks[0], fimK = ks[ks.length - 1]; let ordem = 0;
    const salarios = [...new Set(ks.flatMap(k => D.meses[k].rendas || []).filter(r => !r.va).map(r => r.n))];
    const pes = salarios.map(n => n.replace(/^sal[aá]rio\s*[-–:]?\s*/i, '').trim()).filter(Boolean);
    [0, 1].forEach(i => { R['p:' + i] = { id: 'p:' + i, t: 'p', n: pes[i] || ['Tiago', 'Sthéfani'][i], v: 0, u }; });
    R['p:0'].v = Math.round(+((D.cfg || {}).guardar || {}).inicial || 0);
    const grupos = {}, cartoes = {};
    const cartao = n => { const c = N.norm(n); if (!cartoes[c]) { const id = 'a:card:' + c; cartoes[c] = id; R[id] = { id, t: 'card', n, c: ordem++, u }; } return cartoes[c]; };
    const compra = (id, card, k, d, n, v) => { R[id] = { id, t: 'comp', card, ini: k, tot: 1, d: Math.min(Math.max(d || 1, 1), 31), n, v, cat: 'Outros', c: ordem++, u }; };
    const TIPO = { 'FIXAS': 'casa', 'PESSOAIS': 'casa', 'DIVERSOS': 'div', 'EMPRÉSTIMOS': 'emp' };
    const anota = (t, x, k) => { const c = t + ':' + N.norm(x.n), g = grupos[c] = grupos[c] || { t, n: x.n, m: {} }; g.m[k] = { v: (g.m[k] ? g.m[k].v : 0) + (x.v || 0), so: x.rec === 0 }; };
    ks.forEach(k => {
      const M = D.meses[k];
      (M.rendas || []).forEach(r => anota('ent', { n: r.n.replace(/^(sal[aá]rio)\s*[-–]\s*/i, '$1 '), v: r.v, rec: r.rec }, k));
      (M.contas || []).forEach(x => {
        if (x.pid && (D.cfg.parcelas || []).some(p => p.id === x.pid)) return;
        if (x.c === 'CARTÕES') { const c = cartao(x.n); if (x.v) compra('a:fat:' + x.id + ':' + k, c, k, 1, 'Fatura (valor já lançado)', x.v); } else anota(TIPO[x.c] || 'div', x, k);
      });
      (M.gastos || []).forEach((g, i) => {
        const id = 'a:gasto:' + k + ':' + i;
        if (String(g.f).startsWith('card:')) compra(id, cartao(g.f.slice(5)), k, g.d, g.n || 'Compra', g.v);
        else if (g.f !== 'emerg') R[id] = { id, t: 'div', n: g.n || 'Gasto', v: g.v, ini: k, c: ordem++, u };
      });
    });
    Object.entries(grupos).forEach(([c, g]) => {
      const ms = Object.keys(g.m).sort();
      if (g.t === 'div' && ms.every(k => !g.m[k].v)) return;
      if (/^va$/.test(N.norm(g.n)) && ms.every(k => !g.m[k].v)) return;
      const id = 'a:' + c, ult = ms[ms.length - 1], it = R[id] = { id, t: g.t, n: g.n, v: g.m[ms[0]].v, ini: ms[0], rec: 1, c: ordem++, u };
      if (ult < fimK || g.m[ult].so) it.fim = ult;
      let v = it.v;
      ks.filter(k => k > ms[0] && k <= ult).forEach(k => {
        if (!g.m[k]) R['o:' + id + ':' + k] = { id: 'o:' + id + ':' + k, t: 'o', i: id, m: k, oc: 1, u };
        else if (g.m[k].v !== v) { v = g.m[k].v; R['f:' + id + ':' + k] = { id: 'f:' + id + ':' + k, t: 'f', i: id, m: k, v, u }; }
      });
    });
    ((D.cfg || {}).parcelas || []).forEach(p => {
      if (!N.validoK(p.ini)) return;
      const id = 'a:par:' + p.id, it = R[id] = { id, t: p.c === 'EMPRÉSTIMOS' ? 'emp' : 'div', n: p.n, v: p.v, ini: p.ini, p0: p.p0 || 1, tot: p.tot, rec: 1, folha: p.folha ? 1 : 0, c: ordem++, u };
      ks.filter(k => k >= p.ini && N.diffM(p.ini, k) + it.p0 <= p.tot).forEach(k => {
        const x = (D.meses[k].contas || []).find(y => y.pid === p.id), o = 'o:' + id + ':' + k;
        if (!x) R[o] = { id: o, t: 'o', i: id, m: k, oc: 1, u }; else if (x.v !== p.v) R[o] = { id: o, t: 'o', i: id, m: k, v: x.v, u };
      });
    });
    /* guardado: entrou − saiu de cada mês até hoje, na primeira pessoa (o app antigo não separava) */
    const pct = Math.min(100, Math.max(0, +((D.cfg || {}).guardar || {}).pct || 0));
    ks.filter(k => k <= hoje).forEach(k => {
      const M = D.meses[k], c = N.calc(R, k), fora = N.soma((M.gastos || []).filter(g => g.f === 'emerg'), g => g.v), gastos = N.soma((M.gastos || []).filter(g => g.f === 'pix' || g.f === 'din'), g => g.v);
      const va = N.soma((M.rendas || []).filter(r => r.va), r => r.v) - N.soma((M.gastos || []).filter(g => g.f === 'va'), g => g.v);
      const v = (M.guardar == null ? Math.max(0, Math.round((c.sobra - va + gastos) * pct / 100)) : M.guardar) - fora, id = 'g:' + k + ':0';
      if (v) R[id] = { id, t: 'g', m: k, p: 0, v, u };
    });
    if (!Object.keys(cartoes).length) pes.slice(0, 2).forEach(n => cartao('Cartão ' + n));
    return R;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = N;
  else { raiz.FN = raiz.FN || {}; raiz.FN.N = N; }
})(typeof window !== 'undefined' ? window : globalThis);
