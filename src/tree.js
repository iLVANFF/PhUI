(() => {
  const area = document.querySelector('#win-files .content');
  const lado = area.querySelector('.fx-lado');
  if (!lado) return;
  const endereco = area.querySelector('.fx-end');
  const abertas = new Set();

  const css = document.createElement('style');
  css.textContent = `
    #win-files .fx-lado{width:190px}
    .fx-lado div{white-space:nowrap}
    .fx-seta{width:14px;flex:none;text-align:center;color:#778}`;
  document.head.append(css);

  const ICONE = '<svg viewBox="0 0 32 32"><path fill="#d97b16" d="M2 6h10l3 3h15v18H2z"/><path fill="#ffc247" d="M2 12h28v15H2z"/></svg>';

  function ir(caminho) {
    endereco.value = caminho;
    endereco.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  }

  // Coloca a setinha e, se a pasta estiver aberta, mostra as subpastas
  function preparar(linha, caminho, nivel) {
    const seta = document.createElement('span');
    seta.className = 'fx-seta';
    const filhos = document.createElement('section');
    linha.prepend(seta);
    linha.after(filhos);

    async function desenhar() {
      const aberta = abertas.has(caminho);
      seta.textContent = aberta ? '▾' : '▸';
      filhos.replaceChildren();
      if (!aberta) return;
      const r = await window.phui.list(caminho);
      if (!abertas.has(caminho) || filhos.childElementCount) return;
      (r.items || []).filter((i) => i.dir).forEach((i) => {
        const sub = document.createElement('div');
        sub.style.paddingLeft = 6 + nivel * 14 + 'px';
        if (i.path === endereco.value) sub.className = 'sel';
        sub.innerHTML = ICONE;
        sub.append(i.name);
        sub.onclick = () => ir(i.path);
        filhos.append(sub);
        preparar(sub, i.path, nivel + 1);
      });
    }

    seta.onclick = (e) => {
      e.stopPropagation();
      abertas.has(caminho) ? abertas.delete(caminho) : abertas.add(caminho);
      desenhar();
    };
    desenhar();
  }

  async function montar() {
    const locais = await window.phui.roots();
    const linhas = [...lado.querySelectorAll(':scope > div')];
    if (!linhas.length || linhas[0].dataset.arvore) return;
    linhas[0].dataset.arvore = '1';
    linhas.forEach((linha) => {
      const local = locais.find((l) => l.name === linha.textContent);
      if (local) preparar(linha, local.path, 1);
    });
  }

  new MutationObserver(montar).observe(lado, { childList: true });
  montar();
})();
