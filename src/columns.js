(() => {
  const area = document.querySelector('#win-files .content');
  const lista = area.querySelector('.fx-lista');
  if (!lista) return;
  const endereco = area.querySelector('.fx-end');

  const css = document.createElement('style');
  css.textContent = `
    #win-files .fx-item,#win-files .fx-cab{grid-template-columns:24px 1fr 90px 80px 130px}
    .fx-cab span{cursor:pointer}
    .fx-cab span:hover{color:#ea580c}`;
  document.head.append(css);

  const span = (texto, valor) => {
    const s = document.createElement('span');
    s.textContent = texto;
    if (valor !== undefined) s.dataset.valor = valor;
    return s;
  };
  const tamanho = (b) => {
    if (b === null || b === undefined) return '';
    if (b < 1024) return b + ' B';
    if (b < 1048576) return Math.round(b / 1024) + ' KB';
    if (b < 1073741824) return (b / 1048576).toFixed(1).replace('.', ',') + ' MB';
    return (b / 1073741824).toFixed(1).replace('.', ',') + ' GB';
  };

  let coluna = 1, ordem = 1;

  // Pastas sempre primeiro
  function ordenar() {
    const linhas = [...lista.querySelectorAll('.fx-item')];
    linhas.sort((a, b) => {
      const pa = a.children[2].textContent === 'Pasta';
      const pb = b.children[2].textContent === 'Pasta';
      if (pa !== pb) return pa ? -1 : 1;
      const x = a.children[coluna], y = b.children[coluna];
      if (coluna >= 3) return (Number(x?.dataset.valor || 0) - Number(y?.dataset.valor || 0)) * ordem;
      return x.textContent.localeCompare(y.textContent, 'pt-BR', { numeric: true }) * ordem;
    });
    lista.append(...linhas);
  }

  async function completar() {
    const cab = lista.querySelector('.fx-cab');
    const pasta = endereco.value;
    if (!cab || cab.dataset.pronto || pasta === 'Este PhUI') return;
    cab.dataset.pronto = '1';
    cab.append(span('Tamanho'), span('Modificado'));
    [...cab.children].forEach((titulo, n) => {
      if (!n) return;
      titulo.onclick = () => {
        ordem = coluna === n ? -ordem : 1;
        coluna = n;
        ordenar();
      };
    });

    const info = await window.phui.info(pasta);
    if (!cab.isConnected) return;
    lista.querySelectorAll('.fx-item').forEach((linha) => {
      const i = info[linha.children[1].textContent] || {};
      const data = i.data ? new Date(i.data).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
      linha.append(span(tamanho(i.tamanho), i.tamanho || 0), span(data, i.data || 0));
    });
    ordenar();
  }

  new MutationObserver(completar).observe(lista, { childList: true });
  completar();

  // Botão Novo arquivo
  const botao = document.createElement('button');
  botao.innerHTML = '<svg viewBox="0 0 32 32"><path fill="#fff" stroke="#2563eb" stroke-width="2" d="M7 3h13l6 6v20H7z"/><path stroke="#16a34a" stroke-width="3" d="M16 13v10M11 18h10"/></svg>';
  botao.append('Novo arquivo');
  area.querySelector('.fx-acoes').append(botao);

  botao.onclick = () => {
    const pasta = endereco.value;
    if (pasta === 'Este PhUI' || !lista.querySelector('.fx-cab')) return notify('Abra um disco ou pasta.');
    lista.querySelector('.fx-nome')?.remove();
    const caixa = document.createElement('div');
    caixa.className = 'fx-nome fx-nav';
    const campo = document.createElement('input');
    campo.className = 'fx-end';
    campo.placeholder = 'Nome do arquivo';
    const criar = async () => {
      const r = await window.phui.newFile(pasta, campo.value);
      if (r.error) return notify(r.error);
      area.querySelectorAll(':scope > .fx-nav button')[3].click();
    };
    const ok = document.createElement('button');
    ok.textContent = 'OK';
    ok.onclick = criar;
    const nao = document.createElement('button');
    nao.textContent = 'Cancelar';
    nao.onclick = () => caixa.remove();
    campo.onkeydown = (e) => { if (e.key === 'Enter') criar(); };
    caixa.append(campo, ok, nao);
    lista.prepend(caixa);
    campo.focus();
  };
})();
