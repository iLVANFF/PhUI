(() => {
  const area = document.querySelector('#win-files .content');
  const PASTA = '<path fill="#f7c64b" d="M2 5h7l2 2h11v12H2z"/>';
  const ARQUIVO = '<path fill="none" stroke="#555" stroke-width="1.8" d="M6 2h8l4 4v16H6zM14 2v4h4"/>';

  function linha(texto, icone, acao) {
    const div = document.createElement('div');
    div.className = 'file-row';
    div.style.cursor = 'pointer';
    div.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" style="vertical-align:middle;margin-right:8px">${icone}</svg>`;
    div.append(texto);
    div.onclick = acao;
    area.append(div);
  }

  function titulo(texto) {
    const h = document.createElement('h2');
    h.textContent = texto;
    area.replaceChildren(h);
    area.scrollTop = 0;
  }

  async function inicio() {
        if (/\.(exe|bat|msi|lnk)$/i.test(item.name)) {
      const res = await window.phui.run(item.path);
      if (res.error) notify(res.error);
      return;
        }
    const locais = await window.phui.roots();
    titulo('Este PhUI');
    locais.forEach((l) => linha(l.name, PASTA, () => abrir(l.path)));
  }

  async function abrir(dir) {
    const r = await window.phui.list(dir);
    titulo(r.path);
    linha('Início', PASTA, inicio);
    if (r.parent) linha('Subir um nível', PASTA, () => abrir(r.parent));
    if (r.error) return area.append('Não foi possível abrir: ' + r.error);
    if (!r.items.length) return area.append('Pasta vazia');
    r.items.forEach((i) => linha(i.name, i.dir ? PASTA : ARQUIVO,
      i.dir ? () => abrir(i.path) : () => ver(i, r.path)));
  }

  async function ver(item, pasta) {
    const r = await window.phui.open(item.path);
    titulo(item.name);
    linha('Voltar', PASTA, () => abrir(pasta));
    if (r.error) return area.append(r.error);
    if (r.type === 'image') {
      const img = document.createElement('img');
      img.src = r.data;
      img.style.maxWidth = '100%';
      img.onerror = () => img.replaceWith('Não foi possível mostrar a imagem.');
      area.append(img);
    } else {
      const pre = document.createElement('pre');
      pre.textContent = r.data;
      pre.style.whiteSpace = 'pre-wrap';
      area.append(pre);
    }
  }

  if (window.phui) inicio();
})();
