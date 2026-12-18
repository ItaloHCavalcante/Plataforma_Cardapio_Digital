// Também revalida ao voltar à aba e ao reconectar depois de uma queda de rede.
const eventos = new EventSource(location.pathname.replace(/\/$/, '') + '/eventos');
let versao = 0;
async function atualizar() {
  const atual = ++versao;
  try {
    const resposta = await fetch(location.pathname, { cache: 'no-store' });
    const html = await resposta.text();
    if (atual !== versao) return;
    if (resposta.status === 404) {
      eventos.close();
      document.querySelector('main').textContent = 'Este cardápio não está mais disponível.';
      return;
    }
    if (!resposta.ok) throw new Error();
    const pagina = new DOMParser().parseFromString(html, 'text/html');
    document.title = pagina.title;
    const conteudo = document.querySelector('main');
    const novo = pagina.querySelector('main');
    if (novo && !conteudo.isEqualNode(novo)) conteudo.replaceWith(novo);
  } catch {
    if (atual === versao) setTimeout(atualizar, 5000);
  }
}
eventos.onmessage = atualizar;
eventos.onerror = () => {
  if (eventos.readyState === EventSource.CLOSED) atualizar();
};
document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizar(); });
document.addEventListener('error', e => {
  if (e.target instanceof HTMLImageElement) e.target.hidden = true;
}, true);
