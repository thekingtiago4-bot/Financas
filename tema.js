/* Finanças. · tema antes de pintar a tela (sem piscar). Arquivo próprio porque a página não tem script embutido (CSP).
   auto = acompanha o iPhone; claro ou escuro = escolhido na lua. */
window.FN = window.FN || {};
FN.tema = function () {
  var t = 'auto'; try { t = localStorage.getItem('fin3:tema') || 'auto'; } catch (e) { /* aba privada */ }
  var esc = t === 'escuro' || (t !== 'claro' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.setAttribute('data-tema', esc ? 'escuro' : 'claro');
  var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = esc ? '#000000' : '#FFFFFF';
  return { pref: t, escuro: esc };
};
FN.tema();
