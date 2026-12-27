/* Testes do Finanças. (navegador real + dados inventados). Rodar: node testes/regressao.js (precisa do Playwright).
   Os três blocos rodam ao mesmo tempo: contas (Node), telas (um celular) e dois celulares com um GitHub de mentira. */
const path = require('path');
const { chromium, devices } = require('playwright');
const { subir } = require('./servidor.js');
const N = require('../nucleo.js');
const PORTA = 8131, URL = 'http://localhost:' + PORTA + '/';
let ok = 0; const falhas = [];
const igual = (a, b, n) => { a = JSON.stringify(a); b = JSON.stringify(b); if (a === b) ok++; else { falhas.push(n); console.log('  ✘', n, '\n      esperado:', b, '\n      recebido:', a); } };
const verdade = (c, n) => igual(!!c, true, n);
const K = N.hojeK(), prox = N.addM(K, 1), ant = N.addM(K, -1);

function contas() {
  igual([N.addM('2026-12', 1), N.addM('2026-01', -1), N.addM('2026-05', 20), N.diffM('2026-11', '2027-02')], ['2027-01', '2025-12', '2028-01', 3], 'meses');
  igual([N.brl(123456789), N.brl(-5), N.brl(0), N.digitos('R$ 1.234,56')], ['R$ 1.234.567,89', '− R$ 0,05', 'R$ 0,00', 123456], 'dinheiro');
  for (const [v, t] of [[10000, 3], [8551, 7], [1, 2]]) igual(N.soma(Array.from({ length: t }, (_, i) => N.valParcela(v, t, i + 1))), v, 'parcelas de ' + v + ' somam o valor exato');
  const aplica = (R, l) => { const S = { ...R }; l.forEach(r => { S[r.id] = { u: 5, ...r }; }); return S; };
  let R = { a: { id: 'a', t: 'casa', n: 'Luz', v: 100, ini: '2026-01', rec: 1, u: 1 } }; const val = k => N.itens(R, 'casa', k).map(x => x.v);
  R = aplica(R, N.mudaValor(R, R.a, '2026-03', 150, false)); igual([val('2026-02'), val('2026-03'), val('2026-09')], [[100], [150], [150]], 'valor daqui em diante não mexe no passado');
  R = aplica(R, N.mudaValor(R, R.a, '2026-04', 999, true)); igual([val('2026-04'), val('2026-05')], [[999], [150]], 'valor só deste mês');
  R = aplica(R, N.tira(R, R.a, '2026-05', true)); igual([val('2026-05'), val('2026-06')], [[], [150]], 'excluir só um mês');
  R = aplica(R, N.tira(R, R.a, '2026-07', false)); igual([val('2026-06'), val('2026-07'), val('2025-12')], [[150], [], []], 'excluir daqui em diante');
  /* juntar: qualquer ordem dá o mesmo */
  const x = { p: { id: 'p', t: 'z', v: 1, u: 5 }, q: { id: 'q', t: 'z', v: 1, u: 9 } }, y = { p: { id: 'p', t: 'z', v: 2, u: 7 }, q: { id: 'q', t: 'z', x: 1, u: 3 }, r: { id: 'r', t: 'z', u: 1 } }, w = { p: { id: 'p', t: 'z', v: 3, u: 7 } };
  verdade(N.igual(N.junta(x, y), N.junta(y, x)), 'juntar A+B = B+A'); verdade(N.igual(N.junta(N.junta(x, y), w), N.junta(x, N.junta(y, w))), 'juntar em qualquer ordem'); igual([N.junta(x, y).p.v, N.junta(x, y).q.v, Object.keys(N.junta(x, y)).length], [2, 1, 3], 'vale a mudança mais nova');
  verdade(N.igual(N.novo(K), N.junta(N.novo(K), N.novo(K))), 'dois celulares novos não duplicam');
  igual(Object.values(N.novo(K)).some(r => r.v), false, 'primeira abertura não tem nenhum valor');
  igual(Object.keys(N.limpa({ a: { id: 'a', t: 'casa', u: 1, v: 1.5, ini: K }, b: { id: 'x', t: 'g', u: 1 }, c: { id: 'c', t: 'casa', u: 1, v: 1, ini: K } })), ['c'], 'ficha com defeito não entra');
  /* dados do app antigo (v0.3) */
  const velho = { cfg: { guardar: { pct: 10, inicial: 5000 }, parcelas: [{ id: 'g', n: 'Geladeira', c: 'DIVERSOS', v: 1000, ini: '2026-01', p0: 3, tot: 5 }, { id: 'e', n: 'Banco', c: 'EMPRÉSTIMOS', v: 700, ini: '2026-01', p0: 1, tot: 9, folha: true }] }, meses: {} };
  ['2026-01', '2026-02', '2026-03'].forEach((k, i) => { velho.meses[k] = { k, guardar: i === 1 ? 2000 : null, rendas: [{ n: 'Salário - Ana', v: 50000 }, { n: 'Salário - Bia', v: 30000 }], contas: [{ id: 'l', c: 'FIXAS', n: 'Luz', v: 9000 + i * 500 }, { id: 'c', c: 'CARTÕES', n: 'Azul', v: 4000 }, { id: 'g', pid: 'g', c: 'DIVERSOS', n: 'Geladeira', v: 1000 }, { id: 'e', pid: 'e', c: 'EMPRÉSTIMOS', n: 'Banco', v: 700 }], gastos: i ? [{ d: 3, n: 'Pizza', v: 5000, f: 'card:Azul' }, { d: 4, n: 'Feira', v: 300, f: 'pix' }, { d: 5, n: 'Pneu', v: 1000, f: 'emerg' }] : [] }; });
  const V = N.doAntigo(velho, '2026-03'), c = ['2026-01', '2026-02', '2026-03', '2026-04'].map(k => N.calc(V, k));
  igual(c.map(z => z.sobra), [66000, 60200, 59700, 70000], 'antigo: sobra igual mês a mês e a parcela acaba na hora certa');
  igual([c[0].acj, c[1].acj, c[2].acj, c[3].acj], [11600, 12600, 17600, 17600], 'antigo: guardado acumulado'); igual([V['p:0'].n, V['p:1'].n], ['Ana', 'Bia'], 'antigo: nomes');
  igual(Object.keys(N.limpa(V)).length, Object.keys(V).length, 'antigo: todas as fichas têm forma certa');
}

const erros = [];
async function celular(b, antes, rota) {
  const x = await b.newContext({ ...devices['iPhone 13'], serviceWorkers: 'block' });
  await x.route('https://api.github.com/**', rota || (r => r.abort())); if (antes) await x.addInitScript(antes);
  const p = await x.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => erros.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) erros.push(m.text()); });
  await p.goto(URL); await p.waitForSelector('#sobrou');
  const f = p.locator('#folha'), q = {
    p, x, f, bt: t => f.getByRole('button', { name: t }).last().click(), campo: (c, v) => f.locator('[data-c=' + c + ']').fill(v), txt: async () => (await p.locator('body').innerText()).replace(/\s+/g, ' '),
    sobrou: () => p.locator('#sobrou').innerText(), abre: t => p.locator('#tela [data-a=abre][data-t=' + t + ']').click(), tela: t => p.locator('#dock [data-id=' + t + ']').click(),
    item: n => p.locator('#tela .item', { hasText: n }).click(), fecha: () => f.locator('.pcab [data-a=fecha]').click(),
    add: async (t, n, v) => { await p.locator('.mais').click(); await f.locator('.acao[data-t=' + t + ']').click(); await q.campo('n', n); await q.campo('v', v); },
    compra: async (n, v, cat, d) => { await p.locator('.mais').click(); await q.bt('Compra no cartão'); await q.campo('v', v); await q.campo('n', n); if (d) await q.campo('d', d); await q.bt(cat); }
  };
  return q;
}
async function espera(fn, n, ms = 15000) { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await fn(); if (v) return verdade(true, n); await new Promise(r => setTimeout(r, 100)); } verdade(false, n); }

async function telas(b) {
  const c = await celular(b), { p, f } = c;
  igual(await c.sobrou(), 'R$ 0,00', 'abre zerado');
  const fonte = require('fs').readFileSync(path.resolve(__dirname, '../app.js'), 'utf8'), usa = [...new Set([...fonte.matchAll(/data-a="([a-z]+)"/g)].map(m => m[1]))], tem = await p.evaluate(() => FN.acoes); igual(usa.filter(a => !tem.includes(a)), [], 'todo botão tem ação');
  await c.abre('ent'); await c.item('Salário Tiago'); await c.campo('v', '400000'); await c.bt('Salvar'); await c.item('Salário Sthéfani'); await c.campo('v', '300000'); await c.bt('Salvar'); igual(await c.sobrou(), 'R$ 7.000,00', 'salários');
  await c.abre('ent'); await c.abre('casa'); await c.item('Luz'); await c.campo('v', '20000'); await c.bt('Salvar'); await c.item('Luz'); await c.campo('v', '25000'); await c.bt(/^Só /); await c.bt('Salvar'); igual(await c.sobrou(), 'R$ 6.750,00', 'luz só deste mês');
  await p.getByLabel('Próximo mês').click(); igual(await c.sobrou(), 'R$ 6.800,00', 'mês seguinte volta ao valor normal'); await p.getByLabel('Mês anterior').click(); await c.abre('casa');
  await c.compra('<b>Tênis</b>', '10000', 'Roupa', '9'); await f.locator('[data-k=tot][data-d="1"]').click(); await f.locator('[data-k=tot][data-d="1"]').click(); verdade(/3 vezes de R\$ 33,33/.test(await c.txt()), 'mostra a parcela'); await c.bt('Salvar compra');
  igual(await f.locator('#fatura').innerText(), 'R$ 33,34', 'fatura com a primeira parcela'); verdade((await c.txt()).includes('<b>Tênis</b>'), 'texto do usuário não vira código'); await c.fecha();
  await c.compra('Água com gás', '600', 'Alimentação'); await c.bt('Salvar compra'); await c.fecha();
  /* segurar o cartão */
  const cx = await p.locator('#tela [data-a=cartao]').first().boundingBox(); await p.mouse.move(cx.x + 60, cx.y + 20); await p.mouse.down(); await p.waitForTimeout(550); verdade(await f.locator('#fatura').isVisible(), 'segurar abre as compras'); await p.mouse.up(); await p.waitForTimeout(120); verdade(await f.locator('#fatura').isVisible(), 'soltar não fecha');
  /* arrastar, excluir, desfazer */
  const arrasta = async n => { const r = await f.locator('.compra', { hasText: n }).boundingBox(); await p.mouse.move(r.x + 250, r.y + 25); await p.mouse.down(); await p.mouse.move(r.x + 120, r.y + 27, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(100); };
  await arrasta('Água'); await f.locator('.compra.ab .x').click(); igual(await f.locator('#fatura').innerText(), 'R$ 33,34', 'arrastar e excluir'); await p.getByText('Desfazer').click(); igual(await f.locator('#fatura').innerText(), 'R$ 39,34', 'desfazer devolve');
  await arrasta('Água'); await f.locator('.compra.ab [data-a=edcompra]').first().click(); await c.campo('v', '1000'); await c.bt('Salvar mudanças'); igual(await f.locator('#fatura').innerText(), 'R$ 43,34', 'editar compra');
  await c.fecha(); igual(await c.sobrou(), 'R$ 6.706,66', 'sobra com o cartão');
  await p.getByLabel('Próximo mês').click(); igual(await c.sobrou(), 'R$ 6.766,67', '2ª parcela no mês seguinte'); await p.getByLabel('Mês anterior').click();
  /* empréstimo */
  await c.add('emp', 'Moto', '30000'); await f.locator('[data-k=tot][data-d="1"]').click(); await f.locator('[data-k=tot][data-d="1"]').click(); verdade((await c.txt()).includes('Sobra de ' + N.baixo(K) + ' R$ 6.406,66'), 'prévia do empréstimo'); await c.bt('Salvar'); igual(await c.sobrou(), 'R$ 6.406,66', 'empréstimo à parte desconta');
  await c.item('Moto'); await f.getByRole('switch').click(); await c.bt('Salvar'); igual(await c.sobrou(), 'R$ 6.706,66', 'em folha não desconta de novo'); verdade(/1 de 2 · em folha/.test(await c.txt()), 'mostra a parcela do empréstimo'); await c.abre('emp');
  /* guardar */
  await p.locator('#tela [data-a=guardar]').click(); await c.campo('a', '80000'); await c.campo('b', '70000'); await c.bt('Salvar'); igual(await p.locator('#total').innerText(), 'R$ 1.500,00', 'guardou 1.500'); await p.getByLabel('Próximo mês').click(); igual(await p.locator('#total').innerText(), 'R$ 1.500,00', 'mês seguinte já começa com 1.500');
  await p.locator('#tela [data-a=guardar]').click(); await c.campo('a', '10000'); await c.bt('Salvar'); await c.tela('guardado'); verdade((await c.txt()).includes('R$ 1.600,00'), 'guardado vai acumulando'); await c.tela('inicio'); await p.getByLabel('Mês anterior').click();
  /* só neste mês, excluir com escolha */
  await c.add('div', 'Presente', '5000'); await c.bt('Salvar'); await p.getByLabel('Próximo mês').click(); verdade(!(await c.txt()).includes('Presente'), 'diverso é só do mês'); await c.abre('casa'); await c.item('Mercado'); await c.bt('Excluir daqui em diante'); verdade(!(await p.locator('#tela').innerText()).includes('Mercado'), 'conta sai daqui em diante'); await p.getByLabel('Mês anterior').click(); verdade((await c.txt()).includes('Mercado'), 'e continua no mês anterior');
  await c.add('casa', '', '100'); await c.bt('Salvar'); verdade((await c.txt()).includes('Falta o nome'), 'avisa o que falta'); await c.fecha();
  /* campo de dinheiro: digitar por cima troca o valor */
  await c.item('Luz'); await f.locator('[data-c=v]').tap(); await p.waitForTimeout(50); await p.keyboard.type('12345'); igual(await f.locator('[data-c=v]').inputValue(), 'R$ 123,45', 'digitar por cima troca o valor'); await c.fecha();
  /* cartão */
  await p.locator('[data-a=novo][data-t=card]').click(); await c.campo('n', 'Cartão da loja'); await c.bt('Salvar'); await c.item('Cartão da loja'); await c.bt('Editar cartão'); await c.campo('n', 'Loja azul'); await c.bt('Salvar'); await c.fecha(); verdade((await c.txt()).includes('Loja azul'), 'cria e renomeia cartão');
  await c.item('Cartão Tiago'); await c.bt('Editar cartão'); await c.bt('Excluir cartão'); await c.bt('Toque de novo'); verdade(!(await p.locator('#tela').innerText()).includes('Cartão Tiago'), 'exclui cartão'); await p.getByText('Desfazer').click(); verdade(/Cartão Tiago 2 compras/.test(await c.txt()), 'desfazer devolve o cartão e as compras');
  /* telas, olho, tema, meses */
  await c.tela('relatorio'); verdade(/Roupa R\$ 33,34 .*Alimentação R\$ 10,00/.test(await c.txt()), 'relatório por tipo de gasto'); igual(await p.locator('#tela circle').count(), 3, 'pizza com três fatias'); await p.locator('#tela .chip', { hasText: 'Sthéfani' }).click(); verdade((await c.txt()).includes('Nenhuma compra neste mês'), 'relatório filtra por cartão');
  await c.tela('historico'); await p.locator('#tela .chip', { hasText: 'Luz' }).click(); igual((await c.txt()).match(/Luz, média de .{15}/)?.[0], 'Luz, média de 1 mês R$ 250,00', 'histórico de uma conta'); await c.tela('inicio');
  await p.getByLabel('Esconder ou mostrar valores').click(); igual(await c.sobrou(), 'R$ ••••', 'esconde valores'); await p.getByLabel('Esconder ou mostrar valores').click();
  await p.getByLabel('Modo escuro ou claro').click(); igual(await p.evaluate(() => [document.documentElement.dataset.tema, getComputedStyle(document.body).backgroundColor]), ['escuro', 'rgb(0, 0, 0)'], 'modo escuro');
  await p.locator('[data-a=meses]').click(); const n0 = await f.locator('.grade4 .chip').count(); verdade(n0 >= 19, '18 meses para a frente'); await c.bt('Criar mais 1 ano'); igual(await f.locator('.grade4 .chip').count(), n0 + 12, 'mais 1 ano'); await f.locator('.grade4 .chip').last().click(); verdade((await c.txt()).includes(N.titulo(N.addM(K, 30))), 'vai para o último mês criado');
  const s1 = await c.sobrou(); await p.reload(); await p.waitForSelector('#sobrou'); igual([await c.sobrou(), await p.evaluate(() => document.documentElement.dataset.tema)], ['R$ 6.656,66', 'escuro'], 'fechar e abrir mantém tudo'); verdade(s1, 'mês distante calcula');
  /* ajustes e cópias */
  await p.locator('.lk[data-a=ajustes]').click(); await c.campo('v0', '100000'); await c.campo('n1', 'Sté'); const [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => { navigator.canShare = undefined; document.querySelector('[data-a=exporta]').click(); })]); const arq = await dl.path();
  await c.bt(/^Salvar$/); igual(await p.locator('#total').innerText(), 'R$ 2.500,00', 'saldo que já tinham'); verdade((await c.txt()).includes('Sté'), 'troca o nome');
  await p.locator('.lk[data-a=ajustes]').click(); await f.locator('[data-a=importa]').click(); await p.locator('#arq').setInputFiles({ name: 'c.json', mimeType: 'application/json', buffer: require('fs').readFileSync(arq) }); await espera(async () => await p.locator('#total').innerText() === 'R$ 1.500,00', 'abrir cópia volta os dados');
  igual(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'nada passa da largura');
  await p.evaluate(() => localStorage.setItem('fin3:dados', '{quebrado')); await p.reload(); await p.waitForSelector('#sobrou'); igual(await p.evaluate(() => localStorage.getItem('fin:dados-com-erro')), '{quebrado', 'dado com defeito fica guardado à parte');
  await c.x.close();
  /* quem já usava o app antigo */
  const v = await celular(b, "if(!localStorage.getItem('fin:dados'))localStorage.setItem('fin:dados'," + JSON.stringify(JSON.stringify({ app: 'financas', cfg: { guardar: { pct: 0, inicial: 7700 }, parcelas: [] }, meses: { [K]: { k: K, rendas: [{ n: 'Salário - Ana', v: 10000 }], contas: [{ id: 'l', c: 'FIXAS', n: 'Luz', v: 900 }], gastos: [] } } })) + ')');
  igual([await v.sobrou(), await v.p.locator('#total').innerText()], ['R$ 91,00', 'R$ 77,00'], 'traz os dados do app antigo'); verdade(await v.p.evaluate(() => localStorage.getItem('fin:dados').includes('"Luz"')), 'e não apaga os antigos'); await v.x.close();
}

/* GitHub de mentira: um arquivo, sha e ETag, recusa quem grava em cima de versão velha */
function github() {
  const g = { sha: '', c: '', n: 0, recusas: 0, fora: false, chave: 'github_pat_teste' }, cab = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*, authorization, if-none-match, content-type', 'access-control-allow-methods': 'GET, PUT', 'access-control-expose-headers': 'ETag', 'content-type': 'application/json' };
  g.rota = async r => {
    const q = r.request(), h = q.headers(), dev = (s, o, e) => r.fulfill({ status: s, headers: { ...cab, ...(e || {}) }, body: s === 304 || s === 204 ? '' : JSON.stringify(o || {}) });
    if (g.fora) return r.abort(); if (q.method() === 'OPTIONS') return dev(204);
    if (h.authorization !== 'Bearer ' + g.chave) return dev(401); if (!q.url().includes('/repos/thekingtiago4-bot/financas-dados')) return dev(404); if (!q.url().endsWith('/contents/dados.json')) return dev(200);
    if (q.method() === 'GET') return !g.sha ? dev(404) : h['if-none-match'] === '"' + g.sha + '"' ? dev(304) : dev(200, { sha: g.sha, content: g.c.replace(/(.{60})/g, '$1\n') }, { ETag: '"' + g.sha + '"' });
    const o = JSON.parse(q.postData()); if ((o.sha || '') !== g.sha) { g.recusas++; return dev(g.sha && !o.sha ? 422 : 409); }
    g.sha = 's' + ++g.n; g.c = o.content; return dev(200, { content: { sha: g.sha } });
  }; return g;
}
async function dois(b) {
  const g = github(), [a, s] = await Promise.all([celular(b, null, g.rota), celular(b, null, g.rota)]);
  const nuvem = async c => { await c.p.locator('.lk[data-a=ajustes]').click(); await c.bt('Dois celulares'); };
  await a.add('ent', 'Bônus', '100000'); await a.bt('Salvar');
  await nuvem(a); await a.campo('cod', 'qualquer coisa'); await a.bt(/^Ligar$/); await espera(async () => /não parece um código/.test(await a.txt()), 'recusa código errado');
  await a.campo('cod', 'github_pat_errada'); await a.bt(/^Ligar$/); await espera(async () => /venceu ou foi apagada/.test(await a.txt()), 'explica chave errada'); igual(await a.p.evaluate(() => localStorage.getItem('fin:nuvem')), null, 'não guarda chave errada');
  await a.campo('cod', g.chave); await a.bt(/^Ligar$/); await espera(async () => /Os dois celulares estão iguais/.test(await a.txt()), 'liga o primeiro celular'); const cod = await a.p.evaluate(() => FN.U.codigo());
  await s.add('casa', 'Coisa do outro', '555'); await s.bt('Salvar');
  await nuvem(s); await s.campo('cod', 'Oi, segue:\n' + cod.slice(0, 30) + '\n' + cod.slice(30)); await s.bt(/^Ligar$/).catch(() => {}); await espera(async () => /Os dois celulares estão iguais/.test(await s.txt()), 'segundo celular liga com o código');
  igual(await s.sobrou(), 'R$ 1.000,00', 'o segundo assume os dados da casa'); verdade(await s.p.evaluate(() => JSON.parse(localStorage.getItem('fin3:copias')).some(c => JSON.stringify(c).includes('Coisa do outro'))), 'e guarda cópia do que tinha');
  /* lança num, aparece no outro */
  await a.compra('Mercado da rua', '4000', 'Alimentação'); await a.bt('Salvar compra'); await a.fecha(); await espera(async () => await s.sobrou() === 'R$ 960,00', 'compra de um aparece no outro sozinha');
  /* os dois ao mesmo tempo */
  await Promise.all([['Um', '100'], ['Dois', '200']].map(async ([n, v], i) => { const c = [a, s][i]; await c.add('div', n, v); await c.bt('Salvar'); })); await espera(async () => await a.sobrou() === 'R$ 957,00' && await s.sobrou() === 'R$ 957,00', 'os dois lançam juntos e nada se perde');
  /* sem internet */
  g.fora = true; await s.item('Dois').catch(async () => { await s.abre('div'); await s.item('Dois'); }); await s.bt(/^Excluir$/); await a.add('div', 'Três', '300'); await a.bt('Salvar'); await espera(async () => /Sem internet/.test(await s.txt()), 'avisa que está sem internet'); g.fora = false;
  await Promise.all([a, s].map(c => c.p.evaluate(() => window.dispatchEvent(new Event('online'))))); await espera(async () => await a.sobrou() === 'R$ 956,00' && await s.sobrou() === 'R$ 956,00', 'volta a internet e os dois se acertam, com a exclusão');
  /* formulário aberto não é atropelado */
  await s.add('casa', 'Escrevendo', '700'); await a.add('div', 'Quatro', '400'); await a.bt('Salvar'); await espera(async () => await s.p.evaluate(() => JSON.stringify(FN.U.pega().R).includes('Quatro')), 'chega mudança com formulário aberto'); igual(await s.f.locator('[data-c=n]').inputValue(), 'Escrevendo', 'o que estava digitando continua'); await s.bt('Salvar'); await espera(async () => await a.sobrou() === 'R$ 945,00', 'e depois chega no outro');
  await espera(async () => N.igual(...await Promise.all([a, s].map(c => c.p.evaluate(() => FN.U.pega().R)))), 'no fim os dois têm exatamente as mesmas fichas');
  igual(await a.p.evaluate(() => document.querySelector('#st').textContent), 'Os dois celulares estão iguais', 'mostra que estão iguais');
  await Promise.all([a.x.close(), s.x.close()]);
}

(async () => {
  const s = await subir(path.resolve(__dirname, '..'), PORTA), b = await chromium.launch(); contas();
  const rs = await Promise.allSettled([telas(b), dois(b)]); rs.forEach((r, i) => { if (r.status === 'rejected') { falhas.push(['telas', 'dois celulares'][i] + ' parou'); console.log(r.reason.stack.slice(0, 900)); } });
  igual(erros, [], 'nenhum erro de código'); await b.close(); s.close();
  console.log(ok + ' certos, ' + falhas.length + ' com falha'); process.exit(falhas.length ? 1 : 0);
})();
