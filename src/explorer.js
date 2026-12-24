(() => {
  const area = document.querySelector('#win-files .content');
  const PASTA = '<path fill="#f7c64b" d="M2 5h7l2 2h11v12H2z"/>';
  const ARQUIVO = '<path fill="none" stroke="#555" stroke-width="1.8" d="M6 2h8l4 4v16H6zM14 2v4h4"/>';
  const PROGRAMA = /\.(exe|bat|msi|lnk)$/i;
  const VIDEO = /\.(mp4|webm|m4v)$/i;
  const AUDIO = /\.(mp3|wav|ogg|m4a)$/i;

  function linha(texto, icone, acao) {
    const div = document.createElement('div');
    div.className = 'file-row';
    div.style.cssText = 'cursor:pointer;display:flex;align-items:center;gap:8px';
    div.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24">${icone}</svg>`;
    const nome = document.createElement('span');
    nome.style.cssText = 'flex:1;overflow-wrap:anywhere';
    nome.textContent = texto;
    div.append(nome);
    div.onclick = acao;
    area.append(div);
    return div;
  }

  function botao(texto, acao) {
    const b = document.createElement('button');
    b.textContent = texto;
    b.style.cssText = 'cursor:pointer;padding:4px 8px';
    b.onclick = (e) => { e.stopPropagation(); acao(); };
    return b;
  }

  function titulo(texto) {
    const h = document.createElement('h2');
    h.textContent = texto;
    area.replaceChildren(h);
    area.scrollTop = 0;
  }

  // Caixa para digitar nomes
  function pedirNome(inicial, confirmar) {
    area.querySelector('.caixa-nome')?.remove();
    const caixa = document.createElement('div');
    caixa.className = 'caixa-nome';
    const campo = document.createElement('input');
    campo.value = inicial;
    campo.placeholder = 'Digite o nome';
    campo.style.padding = '6px';
    const ok = () => confirmar(campo.value);
    campo.onkeydown = (e) => { if (e.key === 'Enter') ok(); };
    caixa.append(campo, botao('OK', ok), botao('Cancelar', () => caixa.remove()));
    area.querySelector('h2').after(caixa);
    campo.focus();
  }

  async function concluir(promessa, pasta) {
    const r = await promessa;
    if (r.error) return notify(r.error);
    if (!r.cancelado) abrir(pasta);
  }

  async function inicio() {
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
    area.querySelector('h2').after(botao('+ Nova pasta', () =>
      pedirNome('', (n) => concluir(window.phui.mkdir(r.path, n), r.path))));
    if (!r.items.length) return area.append('Pasta vazia');
    r.items.forEach((i) => {
      const div = linha(i.name, i.dir ? PASTA : ARQUIVO,
        i.dir ? () => abrir(i.path) : () => ver(i, r.path));
      if (!i.dir && PROGRAMA.test(i.name)) div.append(botao('Fixar', () => window.pinApp(i)));
      div.append(
        botao('Renomear', () => pedirNome(i.name, (n) => concluir(window.phui.rename(i.path, n), r.path))),
        botao('Apagar', () => concluir(window.phui.trash(i.path), r.path))
      );
    });
  }

  async function ver(item, pasta) {
    if (PROGRAMA.test(item.name)) {
      const res = await window.phui.run(item.path);
      if (res.error) notify(res.error);
      return;
    }
    const midia = VIDEO.test(item.name) ? 'video' : AUDIO.test(item.name) ? 'audio' : null;
    const r = midia ? {} : await window.phui.open(item.path);
    titulo(item.name);
    linha('Voltar', PASTA, () => abrir(pasta));
    if (r.error) return area.append(r.error);
    if (midia) {
      const player = document.createElement(midia);
      player.controls = true;
      player.style.width = '100%';
      player.onerror = () => player.replaceWith('Formato não suportado.');
      player.src = 'file:///' + encodeURI(item.path.replace(/\\/g, '/')).replace(/#/g, '%23').replace(/\?/g, '%3F');
      area.append(player);
    } else if (r.type === 'image') {
      const img = document.createElement('img');
      img.src = r.data;
      img.style.maxWidth = '100%';
      area.append(img);
    } else {
      const pre = document.createElement('pre');
      pre.textContent = r.data;
      pre.style.whiteSpace = 'pre-wrap';
      area.append(pre);
    }
  }

  document.querySelectorAll('#win-files [data-close], #win-files [data-min]').forEach((b) =>
    b.addEventListener('click', () => area.querySelectorAll('video,audio').forEach((m) => m.pause())));

  if (window.phui) inicio();
  else titulo('Erro: o preload.js não carregou');
})();
