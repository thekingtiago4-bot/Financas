# Finanças. — instruções para o Claude

Contas da casa do Tiago e da esposa, em dois iPhones, sem login. Refeito do zero na v1.0.0 (27/12/2026) a pedido dele: "muito simples, estilo Nubank/iPhone, minimalista, não quero planilha de Excel". Visual do Health Search atual: preto e branco, Barlow, painel que sobe de baixo, barra de ações rápidas; cor só onde informa algo.

## Regras
- Português do Brasil em tudo que o usuário lê. Linguagem simples, de quem não é de finanças.
- Botão criado é botão clicado: testar antes de entregar. `node testes/regressao.js` precisa passar.
- **Dinheiro em centavos inteiros** (`N.brl`, `N.digitos`). Nada de ponto flutuante nas somas.
- **O repositório é PÚBLICO: nenhum valor real** no código, nos testes ou nos exemplos, nem chave de acesso. A primeira abertura traz só nomes (`N.novo`).
- Erro de leitura nunca recria por cima: o texto com defeito vai para `fin:dados-com-erro`. Cópia (`fin3:copias`, até 6) antes de toda ação destrutiva + uma por dia. Os dados do app antigo (`fin:dados`) nunca são apagados.
- CSP no `index.html`: nenhum script embutido nem `onclick=`; único serviço externo é `api.github.com`.
- Todo texto do usuário que vai para `innerHTML` passa por `esc()`.

## Arquivos
`nucleo.js` regras puras (datas, centavos, conta do mês, juntar celulares, trazer dados antigos; roda no Node) · `nuvem.js` os dois celulares (`FN.U`) · `app.js` telas (`T`), painéis (`P`), ações (`A`, uma por `data-a`), toques · `tema.js` tema antes de pintar · `sw.js` offline (rede primeiro).

## Como funciona
- **Fichas**: tudo é `R[id] = {id, t, u, x?, …}` (`u` = hora da última mudança, `x` = apagada). Tipos no topo do `nucleo.js`. Toda mudança passa por `grava()`; ficha apagada fica com `x: 1` (senão o outro celular a traria de volta).
- **Mês não é copiado**: os itens valem de `ini` até `fim`. Valor diferente só num mês = ficha `o`; de um mês em diante = ficha `f`. Assim mudar um valor não mexe no passado.
- **Cartão**: a fatura é a soma das compras (`comp`, valor total + `tot` parcelas a partir de `ini`). Segurar ou tocar no cartão abre as compras; tocar numa compra edita, arrastar mostra Editar/Excluir; Desfazer por 7 s.
- **Empréstimo** `folha: 1` = já descontado no salário: aparece riscado e não entra na conta.
- **Guardado**: fichas `g:<mês>:<pessoa>` + quanto já tinham (`p:0`/`p:1`.v). O saldo só acumula.
- **Dois celulares**: `nuvem.js` lê/grava `dados.json` no repositório privado `financas-dados`; `N.junta` fica com a ficha mais nova; gravação recusada (409/422) = lê, junta e tenta de novo. Confere ao abrir, ao mudar e a cada 8 s com a tela ligada. Celular novo com código assume os dados da casa (guarda cópia do que tinha). Chave só em `fin:nuvem`.
- Formulário aberto não é redesenhado quando chega mudança do outro celular.

## Publicar
Trocar `VERSAO` em `app.js`, `CACHE` em `sw.js` e `version.json`; rodar os testes; commit e push na `main` (GitHub Pages).
