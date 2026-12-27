/* Finanças. · dois celulares com os mesmos dados. Usa um repositório PRIVADO do GitHub do Tiago como caderno:
   um arquivo só (dados.json). Cada celular lê, junta com o seu (N.junta) e grava. Se o outro gravou no meio do caminho,
   o GitHub recusa (409/422) e a gente lê de novo, junta e tenta outra vez: nada se perde.
   A chave de acesso fica só no aparelho ("fin:nuvem"), nunca no código. */
(function () {
  const N = FN.N, U = FN.U = {}, CH = 'fin:nuvem', API = 'https://api.github.com/repos/';
  U.DONO = 'thekingtiago4-bot'; U.REPO = 'financas-dados';
  let cfg = null; try { cfg = JSON.parse(localStorage.getItem(CH)); } catch (e) { cfg = null; }
  let etag = '', sha = '', remoto = null, casaR = '', rodando = null, denovo = false, timer = 0;
  U.st = { e: cfg ? 'espera' : 'desligado', em: 0, msg: '' };
  U.ligada = () => !!cfg;
  const b64 = s => { const b = new TextEncoder().encode(s); let r = ''; for (let i = 0; i < b.length; i += 8192) r += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(r); };
  const de64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const pede = (c, caminho, o = {}) => {
    const ab = new AbortController(), t = setTimeout(() => ab.abort(), 20000);
    return fetch(API + c.o + '/' + c.r + caminho, Object.assign({}, o, { cache: 'no-store', signal: ab.signal, headers: Object.assign({ Authorization: 'Bearer ' + c.t, Accept: 'application/vnd.github+json' }, o.headers) })).finally(() => clearTimeout(t));
  };
  const erro = (st, msg) => Object.assign(new Error(msg), { st });
  const recusa = s => s === 401 ? erro('chave', 'A chave de acesso venceu ou foi apagada.') : s === 403 || s === 429 ? erro('chave', 'O GitHub recusou o acesso. Confira a permissão da chave.') : erro('rede', 'O GitHub não respondeu direito (' + s + ').');

  async function le(c) {
    const r = await pede(c, '/contents/dados.json', { headers: etag ? { 'If-None-Match': etag } : {} });
    if (r.status === 304) return;
    if (r.status === 404) { const p = await pede(c, ''); if (!p.ok) throw p.status === 404 ? erro('chave', 'A chave não enxerga o repositório ' + c.r + '.') : recusa(p.status); etag = sha = casaR = ''; remoto = null; return; }
    if (!r.ok) throw recusa(r.status);
    const j = await r.json(); let d;
    try { d = JSON.parse(de64(j.content)); remoto = N.limpa(d.R); } catch (e) { throw erro('dados', 'O arquivo da nuvem veio com defeito. Nada foi alterado.'); }
    casaR = String(d.casa || ''); sha = j.sha; etag = r.headers.get('ETag') || '';
  }
  async function grava(c, R, casa) {
    const r = await pede(c, '/contents/dados.json', { method: 'PUT', body: JSON.stringify(Object.assign({ message: 'dados', content: b64(JSON.stringify({ app: 'financas', v: 3, casa, R })) }, sha ? { sha } : {})) });
    if (r.status === 409 || r.status === 422) { etag = ''; return false; }
    if (r.status === 404) throw erro('chave', 'A chave só lê. Ela precisa da permissão "Contents: Read and write".');
    if (!r.ok) throw recusa(r.status);
    sha = (await r.json()).content.sha; etag = ''; remoto = R; casaR = casa; return true;
  }
  /* a tela fornece: pega() → {R, casa}; recebe(R) grava o resultado juntado; troca(R, casa) assume os dados da casa */
  async function volta() {
    for (let i = 0; i < 6; i++) {
      const c = cfg; if (!c) return;
      await le(c); if (cfg !== c) return;
      const meu = U.pega();
      if (remoto && casaR !== meu.casa) { U.troca(remoto, casaR); return; }
      const J = remoto ? N.junta(meu.R, remoto) : meu.R;
      if (remoto && !N.igual(J, meu.R)) U.recebe(J);
      if (remoto && N.igual(J, remoto)) return;
      if (await grava(c, J, meu.casa)) return;
      await new Promise(r => setTimeout(r, 200 + Math.random() * 600));
    }
    throw erro('rede', 'O outro celular está gravando agora. Tento de novo já já.');
  }
  U.sinc = () => {
    if (!cfg) return Promise.resolve(false);
    if (rodando) { denovo = true; return rodando; }
    clearTimeout(timer);
    rodando = volta().then(() => { U.st = { e: 'ok', em: Date.now(), msg: '' }; return true; }, e => { U.st = { e: e.st || 'rede', em: U.st.em, msg: e.st ? e.message : 'Sem internet. Envio assim que voltar.' }; return false; })
      .finally(() => { rodando = null; if (U.mostra) U.mostra(); if (denovo) { denovo = false; U.logo(300); } });
    return rodando;
  };
  U.logo = (ms = 1000) => { clearTimeout(timer); timer = setTimeout(U.sinc, ms); };

  const limpaMem = () => { etag = sha = casaR = ''; remoto = null; };
  U.codigo = () => cfg ? 'FIN1.' + b64(JSON.stringify(cfg)) : '';
  U.liga = async txt => {
    txt = String(txt).replace(/\s/g, ''); let c;
    const m = txt.match(/FIN1\.([A-Za-z0-9+/=]+)/);
    if (m) { try { c = JSON.parse(de64(m[1])); } catch (e) { c = null; } if (!c || !/^[\w.-]+$/.test(c.o) || !/^[\w.-]+$/.test(c.r) || !/^[\w-]+$/.test(c.t)) throw new Error('Esse código está incompleto. Copie de novo no outro celular.'); }
    else if (/^(github_pat_|ghp_)\w+$/.test(txt)) c = { o: U.DONO, r: U.REPO, t: txt };
    else throw new Error('Isso não parece um código do Finanças nem uma chave do GitHub.');
    if (rodando) await rodando;
    const antes = cfg; cfg = { o: c.o, r: c.r, t: c.t }; limpaMem();
    if (!await U.sinc()) { const e = new Error(U.st.msg); cfg = antes; limpaMem(); U.st = { e: antes ? 'espera' : 'desligado', em: 0, msg: '' }; throw e; }
    localStorage.setItem(CH, JSON.stringify(cfg));
  };
  U.desliga = () => { cfg = null; limpaMem(); clearTimeout(timer); localStorage.removeItem(CH); U.st = { e: 'desligado', em: 0, msg: '' }; };
})();
