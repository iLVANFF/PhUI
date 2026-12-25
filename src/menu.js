
(() => {
  const menu = document.getElementById('startMenu');
  const blocos = menu.querySelector('.tiles');
  const inicio = document.getElementById('startBtn');

  const css = document.createElement('style');
  css.textContent = `
    #startMenu{background:#1c2130f5;border-radius:12px 12px 0 0;backdrop-filter:blur(12px)}
    #startMenu .tiles{grid-template-columns:repeat(auto-fill,minmax(105px,1fr))}
    #startMenu .tile{background:#ffffff14;border-radius:10px;text-align:center;min-height:86px}
    #startMenu .tile:hover{background:#2563eb}
    #startMenu .tile svg{display:block;width:30px;height:30px;margin:0 auto 6px}
    #startMenu .tile br{display:none}
    #startMenu .task{width:100%;height:40px;border-radius:6px}
    .mn-sair{width:100%;margin-top:14px;padding:12px;border:0;border-radius:8px;background:#b91c1c;color:#fff;cursor:pointer}`;
  document.head.append(css);

  // Tira os blocos sem função
  blocos.querySelectorAll('.tile[onclick]').forEach((t) => { if (t.getAttribute('onclick')) t.remove(); });

  const desenhos = {
    'Bloco de Notas': 'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5',
    'Calculadora': 'M5 3h14v18H5zM8 7h8M8 12h1M12 12h1M16 12h0M8 16h1M12 16h1M16 16h0',
    'Paint': 'M4 20c4 1 5-1 5-3s2-3 4-2M11 14l8-10 2 2-8 10z',
    'Fotos': 'M3 5h18v14H3zM3 17l6-6 4 4 3-3 5 5',
    'Relógio': 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 3',
    'Tarefas': 'M4 6l2 2 3-3M12 7h8M4 14l2 2 3-3M12 15h8',
    'Campo Minado': 'M12 7a6 6 0 100 12 6 6 0 000-12zM12 3v4M5 6l3 3M19 6l-3 3'
  };
  blocos.querySelectorAll('.tile').forEach((t) => {
    const d = desenhos[t.textContent.trim()];
    if (d && !t.querySelector('svg')) {
      t.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="${d}"/></svg>`);
    }
  });

  // Desligar
  const sair = document.createElement('button');
  sair.className = 'mn-sair';
  sair.textContent = '⏻ Desligar o PhUI';
  sair.textContent = 'Desligar o PhUI';
  sair.onclick = () => { if (confirm('Desligar o PhUI?')) window.close(); };
  menu.append(sair);

  // Pesquisa
  const antiga = document.getElementById('search');
  const busca = antiga.cloneNode(true);
  antiga.replaceWith(busca);
  const simples = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const itens = () => [...menu.querySelectorAll('.tile, .task')];

  function filtrar() {
    const q = simples(busca.value);
    itens().forEach((i) => { i.style.display = simples(i.textContent).includes(q) ? '' : 'none'; });
  }

  busca.addEventListener('input', () => {
    if (!menu.classList.contains('open')) inicio.click();
    filtrar();
  });
  busca.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !busca.value.trim()) return;
    const achado = itens().find((i) => i.style.display !== 'none');
    if (!achado) return notify('Nada encontrado.');
    busca.value = '';
    filtrar();
    achado.click();
  });
  inicio.addEventListener('click', () => { busca.value = ''; filtrar(); });

  // Reaplica o filtro quando a lista de programas chega
  new MutationObserver(filtrar).observe(menu, { childList: true, subtree: true });
})();
