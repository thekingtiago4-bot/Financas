/* Finanças. · telas. Os dados são o mapa de fichas do nucleo.js, guardado neste aparelho ("fin3:dados") e, quando ligado,
   dividido com o outro celular pelo nuvem.js. */
(function () {
  'use strict';
  const VERSAO = '1.0.0', N = FN.N, U = FN.U, $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  const IC = { ent: 'M12 4v13M6.5 11.5L12 17l5.5-5.5M5 20.5h14', casa: 'M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z', card: 'M3 6.5h18V18H3zM3 10.5h18M7 15h3', div: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z', emp: 'M3 6.5h18v11H3zM12 9.5a2.5 2.5 0 1 0 .01 0M6 9.5v5M18 9.5v5', cofre: 'M4 5h16v13H4zM7 18v2M17 18v2M12 8.5a3 3 0 1 0 .01 0M12 11.5v3', hist: 'M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5M12 8v4.5l3 2', graf: 'M5 20V11M12 20V4M19 20v-6',
    'Alimentação': 'M7 3v7M4.5 3v4.5a2.5 2.5 0 0 0 5 0V3M7 10v11M17 21v-7h-3c0-6 1-9.5 3-11z', 'Necessário': 'M5 21V5h9v16M3.5 21h12M5 11h9M14 9h2.5L19 11.5V17a1.5 1.5 0 0 1-3 0v-3h-2', 'Lazer': 'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2-5.6-3.2L6.4 20l1.3-6.2L3 9.5l6.3-.7z', 'Roupa': 'M8 4L3 7.5l2 4 2.5-1V20h9v-9.5l2.5 1 2-4L16 4c-1 2-7 2-8 0z', 'Compras': 'M5 8h14l1 13H4zM8.500 10V7a3.500 3.500 0 0 1 7 0v3', 'Saúde': 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z', 'Outros': 'M6 12h.01M12 12h.01M18 12h.01',
    esq: 'M15 5l-7 7 7 7', dir: 'M9 5l7 7-7 7', baixo: 'M5 9l7 7 7-7', cima: 'M5 15l7-7 7 7', x: 'M6 6l12 12M18 6L6 18', soma: 'M12 5v14M5 12h14', menos: 'M5 12h14', lapis: 'M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z', lixo: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
    lua: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z', sol: 'M12 8a4 4 0 1 0 .01 0M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400', olho: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9a3 3 0 1 0 .01 0', semolho: 'M3 3l18 18M6 7.500C4 9 2.500 12 2.500 12s3.500 6.500 9.500 6.500c1.500 0 3-.4 4.200-1M10 5.700c.6-.1 1.300-.2 2-.2 6 0 9.500 6.500 9.500 6.500s-.8 1.500-2.300 3' };
  const ico = (n, t = 20) => '<svg class="ln" width="' + t + '" height="' + t + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + IC[n] + '"/></svg>';
  const GR = { ent: ['Entradas', 'var(--tx)', 'entrada', 'entradas'], casa: ['Contas da casa', 'var(--g1)', 'conta', 'contas'], card: ['Cartões de crédito', 'var(--g2)', 'cartão', 'cartões'], div: ['Diversos', 'var(--g4)', 'gasto', 'gastos'], emp: ['Empréstimos', 'var(--g3)', 'empréstimo', 'empréstimos'] };
  const conta = (n, um, dois) => n + ' ' + (n === 1 ? um : dois);

  /* ---------- dados ---------- */
  let R = null, casa = '', semEspaco = false;
  const hoje = N.hojeK();
  const salvar = () => { semEspaco = !ls.set('fin3:dados', { app: 'financas', v: 3, casa, R }); if (semEspaco) avisa('Não consegui salvar', 'O aparelho está sem espaço.'); };
  function copia(motivo) { const l = ls.get('fin3:copias', []); l.unshift({ t: Date.now(), motivo, casa, R }); l.length = Math.min(l.length, 6); while (l.length && !ls.set('fin3:copias', l)) l.pop(); }
  (function abrir() {
    let bruto = null; try { bruto = localStorage.getItem('fin3:dados'); } catch (e) { /* aba privada */ }
    if (bruto) {
      try { const d = JSON.parse(bruto); R = N.limpa(d.R); casa = d.casa; }
      catch (e) {
        try { localStorage.setItem('fin:dados-com-erro', bruto); } catch (x) { /* sem espaço */ }
        const c = ls.get('fin3:copias', [])[0]; if (c) { R = c.R; casa = c.casa; }
        setTimeout(() => avisa('Os dados vieram com defeito', c ? 'Voltei para a última cópia boa.' : 'Guardei o arquivo com defeito em separado.'), 400);
      }
    }
    if (!R) {
      const velho = ls.get('fin:dados', null);
      if (velho && velho.meses) { try { R = N.doAntigo(velho, hoje); if (R) setTimeout(() => avisa('Trouxe seus dados', 'O que estava no Finanças antigo já está aqui.'), 400); } catch (e) { R = null; setTimeout(() => avisa('Não consegui trazer os dados antigos', 'Eles continuam guardados neste aparelho.'), 400); } }
    }
    if (!R) R = N.novo(hoje);
    if (!casa) casa = N.uid();
    salvar();
    const u = ls.get('fin3:copias', [])[0]; if (!u || new Date(u.t).toDateString() !== new Date().toDateString()) copia('Cópia do dia');
  })();
  /* toda mudança passa aqui: marca a hora, salva, avisa o outro celular. Devolve como era, para o Desfazer. */
  function grava(l) {
    let u = Date.now(); Object.values(R).forEach(r => { if (r.u >= u) u = r.u + 1; });
    const antes = l.map(r => R[r.id] || { id: r.id, t: r.t, x: 1 });
    R = Object.assign({}, R); l.forEach(r => { R[r.id] = Object.assign({}, r, { u }); });
    salvar(); U.logo(); return antes;
  }
  U.pega = () => ({ R, casa });
  U.recebe = J => { R = J; salvar(); pinta(); };
  U.troca = (J, c) => { copia('Antes de usar os dados do outro celular'); R = J; casa = c; salvar(); pinta(); };
  U.mostra = () => { const e = $('#st'); if (e) e.textContent = stTxt(); };

  /* ---------- estado da tela ---------- */
  const S = { tela: 'inicio', m: hoje, ab: {}, oculto: !!ls.get('fin3:oculto', false), f: null, hc: '', rc: '' };
  const h = v => S.oculto ? 'R$ ••••' : N.brl(v);
  const pes = p => (R['p:' + p] || {}).n || ['Tiago', 'Sthéfani'][p];
  const cards = () => N.vivos(R, 'card');
  const ate = () => { const a = R.ate && !R.ate.x ? R.ate.m : '', b = N.addM(hoje, 18); return a > b ? a : b; };
  const de = () => { const p = N.primeiroMes(R), b = N.addM(hoje, -1); return p < b ? p : b; };
  const stTxt = () => { const s = U.st; if (s.e === 'desligado') return 'Dados só neste celular'; if (s.e === 'ok') return 'Os dois celulares estão iguais'; if (s.e === 'espera') return 'Conferindo com o outro celular…'; return s.msg; };

  /* ---------- telas ---------- */
  const T = {};
  T.inicio = () => {
    const c = N.calc(R, S.m);
    const linha = (t, i) => '<button class="row item" data-a="item" data-t="' + t + '" data-id="' + esc(i.id) + '"><span class="g"><span class="d el">' + esc(i.n) + '</span>' +
      (i.tot || t === 'emp' ? '<span class="d mu s el">' + [i.tot ? i.par + ' de ' + i.tot : '', t === 'emp' ? (i.folha ? 'em folha' : 'à parte') : ''].filter(Boolean).join(' · ') + '</span>' : '') + '</span><span class="n' + (i.folha ? ' folha-n' : '') + '">' + h(i.v) + '</span></button>';
    const grupo = t => {
      const l = t === 'card' ? cards() : c.L[t], ab = S.ab[t], g = GR[t], fl = t === 'emp' ? l.filter(x => x.folha).length : 0;
      return '<section class="grupo"><button class="row gcab" data-a="abre" data-t="' + t + '" aria-expanded="' + !!ab + '"><span class="ic" style="color:' + g[1] + '">' + ico(t, 21) + '</span><span class="g"><span class="d b el">' + g[0] + '</span><span class="d mu s el">' +
        (fl ? conta(fl, 'desconta', 'descontam') + ' em folha' : l.length ? conta(l.length, g[2], g[3]) : 'nada lançado') + '</span></span><span class="n">' + h(c.T[t]) + '</span><span class="mu">' + ico(ab ? 'cima' : 'baixo', 16) + '</span></button>' +
        (ab ? '<div class="gcorpo">' + (t === 'card' ? l.map(k => { const cs = c.L.comp.filter(x => x.card === k.id); return '<button class="row item" data-a="cartao" data-segura data-id="' + esc(k.id) + '"><span class="g"><span class="d el">' + esc(k.n) + '</span><span class="d mu s el">' + (cs.length ? conta(cs.length, 'compra', 'compras') + ' · segure para ver' : 'sem compras') + '</span></span><span class="n">' + h(N.soma(cs, x => x.v)) + '</span></button>'; }).join('') : l.map(i => linha(t, i)).join('')) +
          '<button class="add" data-a="novo" data-t="' + t + '">+ Adicionar' + (t === 'card' ? ' cartão' : '') + '</button></div>' : '') + '</section>';
    };
    const pc = c.sobra > 0 ? Math.max(0, Math.min(100, c.gj / c.sobra * 100)) : 0, t = FN.tema();
    return '<div class="mes"><button class="q44 redondo" data-a="mes" data-d="-1" aria-label="Mês anterior"' + (S.m <= de() ? ' disabled style="opacity:.3"' : '') + '>' + ico('esq') + '</button><button class="row" style="width:auto;gap:7px;height:44px" data-a="meses"><h1>' + N.titulo(S.m) + '</h1>' + ico('baixo', 16) + '</button><button class="q44 redondo" data-a="mes" data-d="1" aria-label="Próximo mês"' + (S.m >= ate() ? ' disabled style="opacity:.3"' : '') + '>' + ico('dir') + '</button></div>' +
      '<div class="cd grupos">' + ['ent', 'casa', 'card', 'div', 'emp'].map(grupo).join('') + '</div>' +
      '<div class="hero"><div class="row" style="gap:0"><span class="g m b">' + (c.sobra < 0 ? 'Faltou este mês' : 'Sobrou este mês') + '</span><button class="q44" style="margin:-10px 0" data-a="tema" aria-label="Modo escuro ou claro">' + ico(t.escuro ? 'sol' : 'lua', 21) + '</button><button class="q44" style="margin:-10px -10px -10px 0" data-a="olho" aria-label="Esconder ou mostrar valores">' + ico(S.oculto ? 'semolho' : 'olho', 22) + '</button></div>' +
      '<div class="n v' + (c.sobra < 0 ? ' neg' : '') + '" id="sobrou" style="margin:4px 0 14px">' + h(c.sobra) + '</div><button class="d" style="width:100%" data-a="guardar"><span style="display:flex;gap:8px">' +
      [[pes(0), c.g[0]], [pes(1), c.g[1]], ['Os dois', c.gj]].map((x, i) => '<span class="g"><span class="d m s el">' + esc(i ? x[0] : x[0] + ' guardou') + '</span><span class="n d el" style="font-size:19px' + (i === 2 ? ';color:var(--iva)' : '') + '">' + h(x[1]) + '</span></span>').join('') +
      '</span><span class="barra"><i style="width:' + pc + '%"></i></span><span class="d m s">' + (c.gj ? (c.livre < 0 ? 'Guardado passou do que sobrou em ' + h(-c.livre) : 'Ainda livre: ' + h(c.livre)) : 'Toque para dividir o que sobrou') + '</span></button></div>' +
      '<div class="mu s pe">Total guardado até aqui: <b class="b" id="total">' + h(c.acj) + '</b></div><button class="lk" data-a="ajustes">Ajustes · <span id="st">' + esc(stTxt()) + '</span></button>';
  };
  T.guardado = () => {
    const c = N.calc(R, S.m), base = N.soma([0, 1], p => (R['p:' + p] || {}).v);
    const ms = [...new Set(N.vivos(R, 'g').filter(g => g.v && g.m <= S.m).map(g => g.m))].sort().reverse().slice(0, 24);
    return '<h1 style="padding:8px 4px 18px">Guardado</h1><div class="hero" style="margin:0"><span class="m b">Os dois juntos</span><div class="n v" style="font-size:44px">' + h(c.acj) + '</div><span class="s b" style="color:var(--iva)">' + (c.gj < 0 ? '' : '+ ') + h(c.gj) + ' em ' + N.baixo(S.m) + '</span></div>' +
      '<div class="grade2" style="margin-top:12px">' + [0, 1].map(p => '<div class="cd" style="padding:16px"><span class="mu s d el">' + esc(pes(p)) + '</span><div class="n el" style="font-size:25px">' + h(c.ac[p]) + '</div></div>').join('') + '</div>' +
      '<div class="cd lista" style="padding:16px 16px 6px;margin-top:12px"><span class="b d" style="padding-bottom:4px">Mês a mês</span>' + (ms.length ? ms.map(k => { const g = N.guardou(R, k, 0) + N.guardou(R, k, 1); return '<div class="row" style="min-height:58px"><span class="g"><span class="d">' + N.titulo(k) + '</span><span class="d mu s">ficou com ' + h(N.saldo(R, k, 0) + N.saldo(R, k, 1)) + '</span></span><span class="n" style="font-size:18px;color:var(' + (g < 0 ? '--no' : '--ac') + ')">' + (g < 0 ? '' : '+ ') + h(g) + '</span></div>'; }).join('') : '<p class="mu s">Quando vocês guardarem alguma coisa, aparece aqui.</p>') + (base ? '<div class="row"><span class="g mu">Já tinham antes</span><span class="n mu">' + h(base) + '</span></div>' : '') + '</div>' +
      '<button class="btn" style="margin-top:14px" data-a="guardar">Guardar em ' + N.baixo(S.m) + '</button><button class="lk" data-a="ajustes">Informar quanto já tinham antes</button>';
  };
  const curto = v => S.oculto ? '••' : v >= 100000 ? (v / 100000).toFixed(1).replace('.', ',') + ' mil' : String(Math.round(v / 100));
  const torres = l => { const mx = Math.max(1, ...l.map(x => x.v)); return '<div class="torres">' + l.map(x => '<div class="' + (x.k === S.m ? 'on' : '') + '" title="' + N.titulo(x.k) + ': ' + h(x.v) + '"><div class="a"><span class="n">' + curto(x.v) + '</span><i style="height:' + Math.round(Math.max(0, x.v) / mx * 98) + 'px"></i></div><span class="mu">' + N.nome(x.k).slice(0, 3) + '</span></div>').join('') + '</div>'; };
  T.historico = () => {
    const ops = [['casa', 'Contas da casa'], ['card', 'Cartões']].concat(N.itens(R, 'casa', S.m).map(i => ['i:' + i.id, i.n]), cards().map(c => ['c:' + c.id, c.n]), [['div', 'Diversos'], ['ent', 'Entradas']]);
    if (!ops.some(o => o[0] === S.hc)) S.hc = 'casa';
    const val = k => S.hc[1] === ':' ? (S.hc[0] === 'c' ? N.soma(N.compras(R, k, S.hc.slice(2)), x => x.v) : N.soma(N.itens(R, 'casa', k).filter(i => i.id === S.hc.slice(2)), i => i.v)) : N.calc(R, k).T[S.hc];
    const l = N.ultimos(R, S.m, 6).map(k => ({ k, v: val(k) })), nome = ops.find(o => o[0] === S.hc)[1];
    return '<h1 style="padding:8px 4px 16px">Histórico de contas</h1><div class="chips">' + ops.map(o => '<button class="chip el' + (o[0] === S.hc ? ' on' : '') + '" style="max-width:100%" data-a="hc" data-id="' + esc(o[0]) + '">' + esc(o[1]) + '</button>').join('') + '</div>' +
      '<div class="cd" style="padding:18px 16px 12px;margin-top:14px"><span class="mu s">' + esc(nome) + ', média de ' + conta(l.length, 'mês', 'meses') + '</span><div class="n" style="font-size:32px">' + h(Math.round(N.soma(l, x => x.v) / l.length)) + '</div>' + torres(l) + '</div>' +
      '<div class="cd lista" style="padding:4px 16px;margin-top:12px">' + l.map((x, i) => { const d = i ? x.v - l[i - 1].v : 0; return '<div class="row"><span class="g">' + N.nome(x.k) + '</span><span class="mu s">' + (!i ? '' : !d ? 'igual' : (d > 0 ? 'subiu ' : 'caiu ') + h(Math.abs(d))) + '</span><span class="n" style="font-size:18px;min-width:92px;text-align:right">' + h(x.v) + '</span></div>'; }).reverse().join('') + '</div>';
  };
  T.relatorio = () => {
    const c = N.calc(R, S.m); let ac = 0;
    const fs = [['Contas da casa', 'casa'], ['Cartões', 'card'], ['Diversos', 'div'], ['Empréstimos', 'emp']].map(x => { const p = c.saiu > 0 ? c.T[x[1]] / c.saiu * 100 : 0, f = { n: x[0], cor: GR[x[1]][1], p, off: ac }; ac += p; return f; });
    if (S.rc && !cards().some(k => k.id === S.rc)) S.rc = '';
    const cats = N.porTipo(S.rc ? c.L.comp.filter(x => x.card === S.rc) : c.L.comp), mx = cats.length ? cats[0][1] : 1;
    return '<h1 style="padding:8px 4px 16px">Relatório de ' + N.baixo(S.m) + '</h1><div class="cd" style="padding:18px 16px"><span class="b">Com o que vocês mais gastam</span>' + (c.saiu > 0 ? '<div class="row" style="gap:18px;margin-top:12px"><div style="position:relative;width:138px;height:138px;flex:none"><svg width="138" height="138" viewBox="0 0 42 42" role="img" aria-label="Pizza dos gastos do mês">' +
      fs.filter(f => f.p > 0).map(f => '<circle cx="21" cy="21" r="15.9155" fill="none" stroke="' + f.cor + '" stroke-width="5.5" stroke-dasharray="' + (f.p >= 99.9 ? 100 : Math.max(f.p - 1.2, .4)) + ' 200" stroke-dashoffset="' + -f.off + '" transform="rotate(-90 21 21)"/>').join('') + '</svg><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><span class="mu" style="font-size:13px">Saiu</span><span class="n" style="font-size:17px">' + (S.oculto ? '••••' : N.brl(c.saiu).slice(0, -3)) + '</span></div></div><div class="g" style="display:flex;flex-direction:column;gap:9px">' +
      fs.map(f => '<div class="row" style="gap:8px"><span style="width:10px;height:10px;border-radius:5px;background:' + f.cor + ';flex:none"></span><span class="g s el">' + f.n + '</span><span class="n" style="font-size:17px">' + (f.p > 0 && f.p < 1 ? '<1' : Math.round(f.p)) + '%</span></div>').join('') + '</div></div>' : '<p class="mu s" style="margin:8px 0 0">Nada lançado em ' + N.baixo(S.m) + ' ainda.</p>') + '</div>' +
      '<div class="cd" style="padding:18px 16px;margin-top:12px"><span class="b">Dentro do cartão de crédito</span><div class="chips" style="margin:12px 0 14px">' + [{ id: '', n: 'Todos' }].concat(cards()).map(k => '<button class="chip el' + (k.id === S.rc ? ' on' : '') + '" style="max-width:100%" data-a="rc" data-id="' + esc(k.id) + '">' + esc(k.n.replace(/^Cartão /, '')) + '</button>').join('') + '</div>' +
      (cats.length ? '<div style="display:flex;flex-direction:column;gap:13px">' + cats.map(x => '<div><div class="row" style="gap:9px">' + ico(x[0], 18) + '<span class="g">' + x[0] + '</span><span class="n" style="font-size:17px">' + h(x[1]) + '</span></div><div class="trilho"><i style="width:' + Math.max(1, Math.round(x[1] / mx * 100)) + '%"></i></div></div>').join('') + '</div>' : '<p class="mu s" style="margin:0">Nenhuma compra neste mês.</p>') + '</div>' +
      '<div class="cd" style="padding:18px 16px 12px;margin-top:12px"><span class="b">Quanto saiu por mês</span>' + torres(N.ultimos(R, S.m, 6).map(k => ({ k, v: N.calc(R, k).saiu }))) + '</div>';
  };
  function pinta() {
    const e = $('#tela'), topo = e.scrollTop; e.innerHTML = T[S.tela](); e.scrollTop = topo;
    $('#dock').innerHTML = [['inicio', 'casa', 'Início'], ['guardado', 'cofre', 'Guardado'], 0, ['historico', 'hist', 'Histórico'], ['relatorio', 'graf', 'Relatório']].map(d => d ? '<button class="dk' + (S.tela === d[0] ? ' on' : '') + '" data-a="tela" data-id="' + d[0] + '"' + (S.tela === d[0] ? ' aria-current="page"' : '') + '>' + ico(d[1], 22) + '<span>' + d[2] + '</span></button>' : '<button class="mais" data-a="mais" aria-label="Lançar">' + ico('soma', 24) + '</button>').join('');
    if (S.f && ['cartao', 'meses'].includes(S.f.t)) folha(); // listas acompanham o outro celular; formulário aberto não é mexido
  }

  /* ---------- painéis ---------- */
  const campo = (rot, k, val, o = '') => '<label class="cp g"><span class="mu s d">' + rot + '</span><input data-c="' + k + '" value="' + esc(val) + '" autocomplete="off" ' + o + '></label>';
  const dinheiro = (rot, k, v) => campo(rot, k, N.brl(v || 0), 'class="n" inputmode="numeric" data-din');
  const passo = (tit, sub, k) => '<div class="cp row" style="padding:10px 10px 10px 16px"><span class="g"><span class="d b" data-x="' + k + '">' + tit + '</span><span class="d mu s" data-x="' + k + 's">' + sub + '</span></span><button class="ic q44" data-a="passo" data-k="' + k + '" data-d="-1" aria-label="Menos">' + ico('menos') + '</button><button class="ic q44" data-a="passo" data-k="' + k + '" data-d="1" aria-label="Mais">' + ico('soma') + '</button></div>';
  const chave = (k, tit, sub, on) => '<button class="cp row" style="padding:12px 16px" role="switch" aria-checked="' + !!on + '" data-a="chave" data-k="' + k + '"><span class="g"><span class="d b">' + tit + '</span><span class="d mu s">' + sub + '</span></span><span class="sw' + (on ? ' on' : '') + '"><i></i></span></button>';
  const P = {};
  P.mais = () => ['O que vamos lançar?', '<div class="grade2">' + [['card', 'Compra no cartão', 'compra'], ['casa', 'Conta da casa'], ['div', 'Diversos'], ['ent', 'Entrada'], ['emp', 'Empréstimo'], ['cofre', 'Guardar dinheiro', 'guardar']].map(a => '<button class="cd acao" data-a="' + (a[2] || 'novo') + '" data-t="' + a[0] + '">' + ico(a[0], 24) + '<span>' + a[1] + '</span></button>').join('') + '</div>'];
  P.meses = () => {
    const anos = {}; for (let k = de(); k <= ate(); k = N.addM(k, 1)) (anos[k.slice(0, 4)] = anos[k.slice(0, 4)] || []).push(k);
    return ['Escolha o mês', Object.keys(anos).map(a => '<div class="mu b" style="margin:10px 0 8px">' + a + '</div><div class="grade4">' + anos[a].map(k => { const p = N.parcelado(R, k); return '<button class="chip' + (k === S.m ? ' on' : '') + '" data-a="irmes" data-id="' + k + '">' + N.nome(k).slice(0, 3) + '<small>' + (p ? (S.oculto ? '••' : Math.round(p / 100) + ' reais') : '–') + '</small></button>'; }).join('') + '</div>').join('') + '<p class="mu s" style="margin:14px 2px">O valor embaixo do mês é o que já está parcelado no cartão.</p><button class="btn" data-a="maisano">Criar mais 1 ano</button>'];
  };
  P.cartao = f => {
    const c = R[f.id]; if (!c || c.x) return null;
    const l = N.compras(R, S.m, f.id);
    return [c.n, '<div class="row" style="align-items:flex-end;margin-bottom:10px"><div class="g"><span class="mu s">Fatura de ' + N.baixo(S.m) + '</span><div class="n" style="font-size:38px;line-height:1.1" id="fatura">' + h(N.soma(l, x => x.v)) + '</div></div><span class="mu s" style="padding-bottom:6px">' + conta(l.length, 'compra', 'compras') + '</span></div>' +
      (l.length ? '<p class="mu s" style="margin:0 0 10px">Toque para editar. Arraste para o lado para excluir.</p>' : '<p class="mu" style="margin:14px 0">Nenhuma compra em ' + N.baixo(S.m) + '.</p>') +
      l.map(x => '<div class="compra' + (f.ab === x.id ? ' ab' : '') + '" data-id="' + esc(x.id) + '"><div class="lado"><button data-a="edcompra">' + ico('lapis', 19) + '<span>Editar</span></button><button class="x" data-a="xcompra">' + ico('lixo', 19) + '<span>Excluir</span></button></div><button class="row" data-a="edcompra" data-arrasta><span class="ic">' + ico(x.cat) + '</span><span class="g"><span class="d b el">' + esc(x.n) + '</span><span class="d mu s el">Dia ' + x.d + ' · ' + x.cat + (x.tot > 1 ? ' · ' + x.j + ' de ' + x.tot : '') + '</span></span><span class="n">' + h(x.v) + '</span></button></div>').join('') +
      '<button class="btn" style="margin-top:12px" data-a="compra" data-id="' + esc(c.id) + '">Lançar compra</button><button class="lk" data-a="edcartao" data-id="' + esc(c.id) + '">Editar cartão</button>'];
  };
  const parTxt = e => e.tot > 1 ? [e.tot + ' vezes de ' + N.brl(N.valParcela(e.v, e.tot, e.tot)), 'de ' + N.baixo(N.addM(S.m, 1 - e.j)) + ' até ' + N.baixo(N.addM(S.m, e.tot - e.j))] : ['À vista', 'Toque no + para parcelar'];
  P.compra = e => [e.x ? 'Editar compra' : 'Nova compra', '<div class="form">' + dinheiro(e.tot > 1 ? 'Valor total da compra' : 'Valor da compra', 'v', e.v) + '<div style="display:flex;gap:10px">' + campo('Onde foi', 'n', e.n, 'placeholder="Ex.: Shopping" maxlength="80"') + '<div style="width:92px;flex:none;display:flex">' + campo('Dia', 'd', e.d || '', 'inputmode="numeric" maxlength="2"') + '</div></div>' +
    '<div class="chips' + (cards().length < 3 ? ' ig' : '') + '">' + cards().map(c => '<button class="chip' + (c.id === e.card ? ' on' : '') + '" data-a="esc" data-k="card" data-id="' + esc(c.id) + '">' + esc(c.n) + '</button>').join('') + '</div><span class="mu s" style="margin:2px 2px -2px">Que tipo de gasto foi?</span><div class="chips">' +
    N.CATS.map(c => '<button class="chip i' + (c === e.cat ? ' on' : '') + '" data-a="esc" data-k="cat" data-id="' + c + '">' + ico(c, 18) + '<span>' + c + '</span></button>').join('') + '</div>' + passo(parTxt(e)[0], parTxt(e)[1], 'tot') + (e.tot > 1 ? passo('Parcela ' + e.j + ' de ' + e.tot, 'é a que cai em ' + N.baixo(S.m), 'j') : '') +
    '<p class="erro" data-x="erro" hidden></p><button class="btn" data-a="salvar">' + (e.x ? 'Salvar mudanças' : 'Salvar compra') + '</button>' + (e.x ? '<button class="exc" data-a="xcompra" data-id="' + esc(e.x.id) + '">' + (e.tot > 1 ? 'Excluir compra e parcelas' : 'Excluir compra') + '</button>' : '') + '</div>'];
  const NOVO = { ent: 'Nova entrada', casa: 'Nova conta da casa', div: 'Novo gasto', emp: 'Novo empréstimo', card: 'Novo cartão' }, EX = { ent: 'Ex.: Salário', casa: 'Ex.: Aluguel', div: 'Ex.: Presente', emp: 'Ex.: Empréstimo do banco', card: 'Ex.: Cartão da loja' };
  const sobraCom = e => { const c = N.calc(R, S.m), eu = e.it ? c.L.emp.find(x => x.id === e.it.id && !x.folha) : null; return c.sobra + (eu ? eu.v : 0) - (e.folha ? 0 : e.v || 0); };
  P.item = e => {
    const t = e.g, it = e.it, fixo = it && it.rec && !it.tot && t !== 'emp', mes = N.baixo(S.m);
    let m = campo('Nome', 'n', e.n, 'placeholder="' + EX[t] + '" maxlength="80"').replace(' g"', '"');
    if (t !== 'card') m += dinheiro(t === 'emp' ? 'Valor da parcela' : 'Valor', 'v', e.v).replace(' g"', '"');
    if (fixo) m += '<span class="mu s" style="margin:2px 2px -2px">Este valor vale para</span><div class="chips ig">' + [['', 'De ' + mes + ' em diante'], ['1', 'Só ' + mes]].map(o => '<button class="chip' + (o[0] === e.so ? ' on' : '') + '" data-a="esc" data-k="so" data-id="' + o[0] + '">' + o[1] + '</button>').join('') + '</div>';
    if (!it && ['ent', 'casa', 'div'].includes(t)) m += chave('rec', 'Repete todo mês', e.rec ? 'Já aparece nos próximos meses' : 'Só em ' + mes, e.rec);
    if (t === 'emp') m += passo(e.tot ? e.tot + ' parcelas' : 'Sem número de parcelas', e.tot ? 'termina em ' + N.titulo(N.addM(S.m, e.tot - e.j)).toLowerCase() : 'Toque no + para informar', 'tot') + (e.tot > 1 ? passo('Parcela ' + e.j + ' de ' + e.tot, 'é a que cai em ' + mes, 'j') : '') + chave('folha', 'Desconta em folha', e.folha ? 'O salário já vem com esse desconto' : 'Ainda vai sair do salário', e.folha) +
      '<div class="caixa"><div class="row s"><span class="g mu">Este empréstimo</span><span data-x="desc">' + (e.folha ? 'já descontado' : '− ' + N.brl(e.v || 0)) + '</span></div><div class="row b"><span class="g">Sobra de ' + mes + '</span><span class="n" style="font-size:19px" data-x="sobra">' + N.brl(sobraCom(e)) + '</span></div></div>';
    m += '<p class="erro" data-x="erro" hidden></p><button class="btn" data-a="salvar">Salvar</button>';
    if (it) m += t === 'card' ? '<button class="exc" data-a="xitem">' + (e.conf ? 'Toque de novo: apaga o cartão e as compras dele' : 'Excluir cartão') + '</button>' : fixo ? '<div style="display:flex;gap:8px"><button class="exc" data-a="xitem" data-so="1">Excluir só de ' + mes + '</button><button class="exc" data-a="xitem">Excluir daqui em diante</button></div>' : '<button class="exc" data-a="xitem">Excluir</button>';
    return [it ? 'Editar' : NOVO[t], '<div class="form">' + m + '</div>'];
  };
  const guardaTxt = e => { const c = N.calc(R, S.m), j = (e.a || 0) + (e.b || 0); return { j: N.brl(j), l: N.brl(c.sobra - j), t: N.brl(c.acj - c.gj + j) }; };
  P.guardar = e => { const c = N.calc(R, S.m), x = guardaTxt(e); return ['Dividir o que sobrou', '<div class="form"><div class="row"><span class="g mu">' + (c.sobra < 0 ? 'Faltou em ' : 'Sobrou em ') + N.baixo(S.m) + '</span><span class="n" style="font-size:22px">' + h(c.sobra) + '</span></div>' + [['a', 0], ['b', 1]].map(p => dinheiro(esc(pes(p[1])) + ' guarda', p[0], e[p[0]]).replace(' g"', '"')).join('') +
    '<div class="caixa">' + [['Os dois juntos', 'j'], ['Ainda livre', 'l'], [N.nome(N.addM(S.m, 1)) + ' começa com', 't']].map(l => '<div class="row"><span class="g' + (l[1] === 't' ? ' b' : ' mu') + '">' + l[0] + '</span><span class="n" style="font-size:19px' + (l[1] === 't' ? ';color:var(--ac)' : '') + '" data-x="' + l[1] + '">' + x[l[1]] + '</span></div>').join('') + '</div><button class="btn" data-a="salvar">Salvar</button></div>']; };
  P.ajustes = e => {
    const l = ls.get('fin3:copias', []);
    return ['Ajustes', '<div class="form"><button class="cp row" style="min-height:62px" data-a="nuvem"><span class="g"><span class="d b">Dois celulares</span><span class="d mu s">' + esc(stTxt()) + '</span></span>' + ico('dir', 18) + '</button><span class="mu s">Aparência</span><div class="chips ig">' + [['auto', 'Automático'], ['claro', 'Claro'], ['escuro', 'Escuro']].map(o => '<button class="chip' + (FN.tema().pref === o[0] ? ' on' : '') + '" data-a="settema" data-id="' + o[0] + '">' + o[1] + '</button>').join('') + '</div>' +
      '<span class="mu s">Quem guarda, e quanto já tinha antes</span>' + [['n0', 'v0', 'Pessoa 1'], ['n1', 'v1', 'Pessoa 2']].map(p => '<div style="display:flex;gap:10px">' + campo(p[2], p[0], e[p[0]], 'maxlength="30"') + campo('Já tinha', p[1], N.brl(e[p[1]] || 0), 'inputmode="numeric" data-din') + '</div>').join('') + '<button class="btn" data-a="salvar">Salvar</button>' +
      '<span class="mu s" style="margin-top:6px">Cópia dos dados</span><div style="display:flex;gap:8px"><button class="btn sec" data-a="exporta">Guardar cópia</button><button class="btn sec" data-a="importa">Abrir cópia</button></div>' + l.map((c, i) => '<button class="row s" style="min-height:44px" data-a="volta" data-i="' + i + '"><span class="g">' + esc(c.motivo) + '<span class="mu d">' + new Date(c.t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) + '</span></span><span class="b" style="color:var(--ac)">' + (e.conf === i ? 'Confirmar' : 'Voltar para esta') + '</span></button>').join('') + '<p class="mu s" style="text-align:center;margin:6px 0 0">Finanças. versão ' + VERSAO + '</p></div>'];
  };
  P.nuvem = e => {
    if (U.ligada()) return ['Dois celulares', '<div class="form"><div class="caixa"><b class="b d">' + esc(stTxt()) + '</b><span class="mu s">' + (U.st.em ? 'Última conferida às ' + new Date(U.st.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : 'Ainda não conferi') + '</span></div><p class="mu" style="margin:4px 2px">Para ligar o outro celular: instale o app nele, abra Ajustes, Dois celulares, e cole o código.</p><button class="btn" data-a="mandacod">Mandar o código</button><p class="mu s" style="margin:0 2px">Quem tem o código vê e muda as contas da casa. Mande só para quem é de casa e apague a mensagem depois.</p><button class="btn sec" data-a="sincja">Conferir agora</button><button class="exc" data-a="desliga">' + (e.conf ? 'Toque de novo para desligar' : 'Desligar deste celular') + '</button></div>'];
    const g = 'https://github.com/', q = 'https://github.com/settings/personal-access-tokens/new?name=Financas&description=App+Financas&expires_in=none&contents=write&target_name=' + U.DONO;
    return ['Dois celulares', '<div class="form"><p style="margin:0 2px">O que um lançar aparece no outro. Cole aqui o código do outro celular' + (e.pri ? ' ou a chave do GitHub' : '') + '.</p><label class="cp"><span class="mu s d">Código</span><textarea rows="3" data-c="cod" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">' + esc(e.cod || '') + '</textarea></label><p class="erro" data-x="erro" hidden></p><button class="btn" data-a="liga">Ligar</button>' +
      (e.pri ? '<div class="caixa"><b class="b">Só na primeira vez, no seu celular</b><ol style="margin:8px 0;padding-left:20px;display:grid;gap:8px"><li>Crie o caderno: repositório <b>privado</b> com o nome <b>' + U.REPO + '</b>.</li><li>Crie a chave: em "Repository access" marque "Only select repositories" e escolha <b>' + U.REPO + '</b>. Em "Permissions", "Contents" fica em "Read and write".</li><li>Copie a chave, volte aqui, cole em cima e toque em Ligar.</li></ol></div><a class="btn sec" target="_blank" rel="noopener" href="' + g + 'new?name=' + U.REPO + '&visibility=private">1. Criar o caderno</a><a class="btn sec" target="_blank" rel="noopener" href="' + esc(q) + '">2. Criar a chave</a>' : '<button class="lk" data-a="pri">Este é o primeiro celular</button>') + '</div>'];
  };
  function folha(anima) {
    const e = $('#folha'); if (!S.f) { e.hidden = true; e.innerHTML = ''; return; }
    const r = P[S.f.t](S.f); if (!r) { S.f = null; return folha(); }
    const velho = e.querySelector('.painel'), y = !anima && velho ? velho.scrollTop : 0;
    e.hidden = false; e.innerHTML = '<button class="fundo' + (anima ? ' sobe' : '') + '" data-a="fecha" aria-label="Fechar"></button><div class="painel' + (anima ? ' sobe' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(r[0]) + '"><div class="pcab"><h2 class="el">' + esc(r[0]) + '</h2><button class="q44 redondo" data-a="fecha" aria-label="Fechar">' + ico('x', 18) + '</button></div>' + r[1] + '</div>';
    e.querySelector('.painel').scrollTop = y;
  }
  const abre = f => { const troca = S.f; if ($('#aviso').classList.contains('emb')) $('#aviso').hidden = true; S.f = f; folha(!troca); };
  const fecha = () => { const v = S.f && S.f.volta; S.f = v || null; folha(); };
  const x = (k, t) => { const e = document.querySelector('#folha [data-x="' + k + '"]'); if (e) { e.textContent = t; if (k === 'erro') { e.hidden = !t; if (t) e.scrollIntoView({ block: 'nearest' }); } } };
  let tAviso = 0, desfaz = null;
  function avisa(t, s, antes) {
    const e = $('#aviso'); clearTimeout(tAviso); desfaz = antes || null; e.hidden = false; e.classList.toggle('emb', !S.f);
    e.innerHTML = '<span class="g"><span class="d b el">' + esc(t) + '</span>' + (s ? '<span class="d m s">' + esc(s) + '</span>' : '') + '</span>' + (antes ? '<button data-a="desfazer">Desfazer</button>' : '');
    tAviso = setTimeout(() => { e.hidden = true; desfaz = null; }, 7000);
  }

  /* ---------- ações ---------- */
  const diaHoje = () => S.m === N.hojeK() ? new Date().getDate() : 1;
  const novaCompra = (card, volta) => { const c = cards(); if (!c.length) { S.ab.card = 1; return abre({ t: 'item', g: 'card', n: '' }); } abre({ t: 'compra', n: '', v: 0, d: diaHoje(), cat: '', card: card || (c.length === 1 ? c[0].id : ls.get('fin3:cartao', '') || c[0].id), tot: 1, j: 1, volta }); };
  const idDe = b => b.dataset.id || (b.closest('.compra') || { dataset: {} }).dataset.id;
  const A = {
    tela: b => { S.tela = b.dataset.id; $('#tela').scrollTop = 0; pinta(); },
    abre: b => { S.ab[b.dataset.t] = !S.ab[b.dataset.t]; pinta(); },
    mes: b => { const k = N.addM(S.m, +b.dataset.d); if (k >= de() && k <= ate()) { S.m = k; pinta(); } },
    meses: () => abre({ t: 'meses' }), irmes: b => { S.m = b.dataset.id; S.f = null; folha(); pinta(); },
    maisano: () => { grava([{ id: 'ate', t: 'ate', m: N.addM(ate(), 12) }]); pinta(); },
    hc: b => { S.hc = b.dataset.id; pinta(); }, rc: b => { S.rc = b.dataset.id; pinta(); },
    olho: () => { S.oculto = !S.oculto; ls.set('fin3:oculto', S.oculto); pinta(); },
    tema: () => poeTema(FN.tema().escuro ? 'claro' : 'escuro'), settema: b => { poeTema(b.dataset.id); folha(); },
    mais: () => abre({ t: 'mais' }), fecha,
    cartao: b => abre({ t: 'cartao', id: b.dataset.id }),
    compra: b => novaCompra(b.dataset.id, S.f && S.f.t === 'cartao' ? S.f : null),
    edcompra: b => { const c = R[idDe(b)], volta = S.f; if (!c || c.x) return; volta.ab = ''; abre({ t: 'compra', x: c, n: c.n, v: c.v, d: c.d, cat: c.cat, card: c.card, tot: c.tot, j: N.diffM(c.ini, S.m) + 1, volta }); },
    xcompra: b => { const c = R[idDe(b)]; if (!c || c.x) return; const a = grava([Object.assign({}, c, { x: 1 })]); S.f = { t: 'cartao', id: c.card }; folha(); pinta(); avisa('Apagou: ' + c.n, c.tot > 1 ? 'As ' + c.tot + ' parcelas saíram' : h(c.v) + ' a menos na fatura', a); },
    edcartao: b => { const c = R[b.dataset.id]; abre({ t: 'item', g: 'card', it: c, n: c.n, volta: S.f }); },
    novo: b => { const g = b.dataset.t; abre({ t: 'item', g, n: '', v: 0, rec: g === 'casa' || g === 'ent', tot: 0, j: 1, folha: false }); },
    item: b => { const i = N.itens(R, b.dataset.t, S.m).find(y => y.id === b.dataset.id); if (i) abre({ t: 'item', g: b.dataset.t, it: i.it, n: i.n, v: i.v, v0: i.v, so: i.so ? '1' : '', tot: i.tot, j: i.tot ? i.par : 1, folha: i.folha }); },
    xitem: b => {
      const e = S.f, t = e.g, it = R[e.it.id]; if (!it) return fecha();
      if (t === 'card') { if (!e.conf) { e.conf = 1; return folha(); } copia('Antes de excluir ' + it.n); }
      const a = grava(t === 'card' ? N.tiraCartao(R, it) : N.tira(R, it, S.m, !!b.dataset.so)); S.f = null; folha(); pinta();
      avisa('Apagou: ' + it.n, t === 'card' ? 'O cartão e as compras dele saíram' : b.dataset.so ? 'Só de ' + N.baixo(S.m) : it.rec ? 'De ' + N.baixo(S.m) + ' em diante' : '', a);
    },
    guardar: () => abre({ t: 'guardar', a: N.guardou(R, S.m, 0), b: N.guardou(R, S.m, 1) }),
    ajustes: () => abre({ t: 'ajustes', n0: pes(0), n1: pes(1), v0: R['p:0'] ? R['p:0'].v : 0, v1: R['p:1'] ? R['p:1'].v : 0 }),
    esc: b => { S.f[b.dataset.k] = b.dataset.id; folha(); }, chave: b => { S.f[b.dataset.k] = !S.f[b.dataset.k]; folha(); },
    passo: b => { const e = S.f, d = +b.dataset.d; if (b.dataset.k === 'tot') { e.tot = Math.max(e.t === 'compra' ? 1 : 0, Math.min(e.t === 'compra' ? 60 : 480, e.tot + d)); e.j = Math.max(1, Math.min(e.j, e.tot || 1)); } else e.j = Math.max(1, Math.min(e.tot, e.j + d)); folha(); },
    desfazer: () => { if (!desfaz) return; grava(desfaz); desfaz = null; $('#aviso').hidden = true; pinta(); },
    salvar: () => {
      const e = S.f, n = String(e.n || '').trim(); let l = [];
      if (e.t === 'guardar') l = [e.a, e.b].map((v, p) => ({ id: 'g:' + S.m + ':' + p, t: 'g', m: S.m, p, v: v || 0 })).filter((g, p) => g.v !== N.guardou(R, S.m, p));
      else if (e.t === 'ajustes') l = [0, 1].map(p => ({ id: 'p:' + p, t: 'p', n: String(e['n' + p]).trim() || pes(p), v: e['v' + p] || 0 }));
      else if (e.t === 'compra') {
        if (!e.v) return x('erro', 'Falta o valor da compra.'); if (!n) return x('erro', 'Falta dizer onde foi.'); if (!e.cat) return x('erro', 'Escolha o tipo de gasto.');
        if (!R[e.card] || R[e.card].x) return x('erro', 'Escolha o cartão.');
        const ini = N.addM(S.m, 1 - e.j);
        l = [Object.assign({ id: N.uid(), t: 'comp', c: Date.now() }, e.x || {}, { n, v: e.v, d: Math.max(1, Math.min(31, +e.d || 1)), cat: e.cat, card: e.card, tot: e.tot, ini })]; delete l[0].x;
        ls.set('fin3:cartao', e.card); S.ab.card = 1; grava(l); S.f = { t: 'cartao', id: e.card }; folha(); return pinta();
      } else {
        if (!n) return x('erro', 'Falta o nome.'); if (e.g !== 'card' && !e.v && !e.it) return x('erro', 'Falta o valor.');
        S.ab[e.g] = 1;
        if (e.g === 'card') l = [Object.assign({ id: N.uid(), t: 'card', c: Date.now() }, e.it ? R[e.it.id] : {}, { n })];
        else if (!e.it) l = [Object.assign({ id: N.uid(), t: e.g, n, v: e.v, ini: S.m, rec: e.g === 'emp' || e.rec ? 1 : 0, c: Date.now() }, e.g === 'emp' ? { folha: e.folha ? 1 : 0 } : {}, e.tot ? { tot: e.tot, p0: e.j } : {})];
        else {
          let it = Object.assign({}, R[e.it.id], { n });
          if (e.g === 'emp') { it.folha = e.folha ? 1 : 0; if (e.tot) { it.tot = e.tot; it.p0 = e.j - N.diffM(it.ini, S.m); if (it.p0 < 1) { it.ini = N.addM(S.m, 1 - e.j); it.p0 = 1; } } else { delete it.tot; delete it.p0; } }
          delete it.x; const base = Object.assign({}, R, { [it.id]: it }), so = e.so === '1';
          const mudou = e.v !== e.v0 || so !== !!(R['o:' + it.id + ':' + S.m] && !R['o:' + it.id + ':' + S.m].x);
          const m = mudou ? N.mudaValor(base, it, S.m, e.v || 0, so) : []; l = m.some(r => r.id === it.id) ? m : [it].concat(m);
        }
      }
      if (l.length) grava(l); S.f = e.volta || null; folha(); pinta();
    },
    nuvem: () => abre({ t: 'nuvem', volta: S.f }), pri: () => { S.f.pri = 1; folha(); },
    liga: async b => { if (!String(S.f.cod || '').trim()) return x('erro', 'Cole o código primeiro.'); const f = S.f; b.disabled = true; b.textContent = 'Ligando…'; x('erro', ''); try { await U.liga(f.cod); f.cod = ''; if (S.f === f) S.f = null; folha(); pinta(); avisa('Pronto, celulares ligados', 'O que um lançar aparece no outro.'); } catch (e) { b.disabled = false; b.textContent = 'Ligar'; x('erro', e.message); } },
    desliga: () => { if (!S.f.conf) { S.f.conf = 1; return folha(); } U.desliga(); S.f.conf = 0; folha(); pinta(); },
    sincja: async b => { b.disabled = true; b.textContent = 'Conferindo…'; await U.sinc(); if (S.f && S.f.t === 'nuvem') folha(); },
    mandacod: async () => { const c = U.codigo(); try { if (navigator.share) return await navigator.share({ text: c }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(c); avisa('Código copiado', 'Cole na conversa com quem é de casa.'); } catch (e) { avisa('Não consegui copiar', 'Tente de novo.'); } },
    exporta: async () => {
      const f = new File([JSON.stringify({ app: 'financas', v: 3, casa, R })], 'financas-copia-' + new Date().toISOString().slice(0, 10) + '.json', { type: 'application/json' });
      try { if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    },
    importa: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.id = 'arq'; i.hidden = true; i.onchange = async () => { try { const d = JSON.parse(await i.files[0].text()), v = d.dados && d.dados.meses ? d.dados : d; assume(v.meses ? N.doAntigo(v, N.hojeK()) : N.limpa(d.R), 'Antes de abrir uma cópia'); } catch (e) { avisa('Não consegui abrir', 'Esse arquivo não é uma cópia do Finanças.'); } i.remove(); }; document.body.append(i); i.click(); },
    volta: b => { const i = +b.dataset.i, c = ls.get('fin3:copias', [])[i]; if (!c) return; if (S.f.conf !== i) { S.f.conf = i; return folha(); } assume(c.R, 'Antes de voltar uma cópia'); }
  };
  /* assumir outra versão dos dados = mudança normal: o que não existe nela sai, e o outro celular recebe também */
  function assume(J, motivo) {
    if (!J || !Object.keys(J).length) throw new Error('vazio');
    copia(motivo); const l = Object.values(J).concat(Object.values(R).filter(r => !J[r.id] && !r.x).map(r => Object.assign({}, r, { x: 1 })));
    grava(l); S.f = null; folha(); pinta(); avisa('Dados trocados', 'A versão de antes ficou nas cópias, em Ajustes.');
  }
  function poeTema(t) { try { localStorage.setItem('fin3:tema', t); } catch (e) { /* aba privada */ } FN.tema(); pinta(); }

  /* ---------- toques ---------- */
  let seg = 0, foi = false, px = null, py = 0, arr = null;
  FN.acoes = Object.keys(A);
  const clica = b => { const f = A[b.dataset.a]; if (f) f(b); };
  document.addEventListener('click', e => { if (foi) { foi = false; e.preventDefault(); return; } const b = e.target.closest('[data-a]'); if (b && !b.disabled) clica(b); else if (e.target.closest('#aviso')) $('#aviso').hidden = true; });
  document.addEventListener('pointerdown', e => {
    foi = false; clearTimeout(seg); px = e.clientX; py = e.clientY; arr = e.target.closest('[data-arrasta]');
    const b = e.target.closest('[data-segura]'); if (b) seg = setTimeout(() => { foi = true; clica(b); }, 420);
  });
  document.addEventListener('pointermove', e => {
    if (px == null) return; const dx = e.clientX - px, dy = e.clientY - py;
    if (Math.hypot(dx, dy) > 10) clearTimeout(seg);
    if (arr && Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy) * 1.3) { const c = arr.closest('.compra'); document.querySelectorAll('.compra.ab').forEach(o => { if (o !== c) o.classList.remove('ab'); }); c.classList.toggle('ab', dx < 0); if (S.f) S.f.ab = dx < 0 ? c.dataset.id : ''; arr = null; foi = true; }
  });
  const solta = () => { clearTimeout(seg); px = null; arr = null; if (foi) setTimeout(() => { foi = false; }, 60); };
  document.addEventListener('pointerup', solta); document.addEventListener('pointercancel', solta);
  document.addEventListener('contextmenu', e => { if (e.target.closest('button')) e.preventDefault(); });
  document.addEventListener('input', e => {
    const i = e.target, k = i.dataset.c, f = S.f; if (!k || !f) return;
    if ('din' in i.dataset) { f[k] = N.digitos(i.value); i.value = N.brl(f[k]); try { i.setSelectionRange(i.value.length, i.value.length); } catch (x) { /* ok */ } }
    else { if (k === 'd') i.value = i.value.replace(/\D/g, ''); f[k] = i.value; }
    x('erro', '');
    if (f.t === 'compra') { const p = parTxt(f); x('tot', p[0]); x('tots', p[1]); }
    if (f.t === 'guardar') { const g = guardaTxt(f); ['j', 'l', 't'].forEach(c => x(c, g[c])); }
    if (f.t === 'item' && f.g === 'emp') { x('desc', f.folha ? 'já descontado' : '− ' + N.brl(f.v || 0)); x('sobra', N.brl(sobraCom(f))); }
  });
  document.addEventListener('focusin', e => { if ('din' in (e.target.dataset || {})) setTimeout(() => { try { e.target.setSelectionRange(0, e.target.value.length); } catch (x) { /* ok */ } }, 0); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && S.f) fecha();
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); const l = [...document.querySelectorAll('#folha input')], n = l[l.indexOf(e.target) + 1]; if (n) n.focus(); else e.target.blur(); }
  });
  /* teclado do iPhone: o painel sobe junto */
  const vv = window.visualViewport; if (vv) { const aj = () => document.documentElement.style.setProperty('--kb', Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) + 'px'); vv.addEventListener('resize', aj); vv.addEventListener('scroll', aj); }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { FN.tema(); pinta(); });

  /* ---------- ligado com o outro celular + versão nova ---------- */
  const vendo = () => document.visibilityState === 'visible';
  setInterval(() => { if (vendo() && U.ligada()) U.sinc(); }, 8000);
  document.addEventListener('visibilitychange', () => { U.sinc(); if (vendo()) versao(); });
  window.addEventListener('online', () => U.sinc());
  async function versao() { try { const v = await (await fetch('version.json', { cache: 'no-store' })).json(); if (v.versao !== VERSAO && !S.f && sessionStorage.getItem('fin3:v') !== v.versao) { sessionStorage.setItem('fin3:v', v.versao); location.reload(); } } catch (e) { /* sem internet */ } }
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  pinta(); U.sinc(); versao();
})();
