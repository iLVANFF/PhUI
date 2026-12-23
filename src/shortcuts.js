(() => {
  const CHAVE = 'phui-atalhos';
  const area = document.createElement('div');
  area.style.cssText = 'position:absolute;top:18px;left:110px;bottom:60px;display:flex;flex-direction:column;flex-wrap:wrap;align-content:flex-start;gap:12px;pointer-events:none';
  document.querySelector('.wallpaper').after(area);

  function ler() {
    try { return JSON.parse(localStorage.getItem(CHAVE)) || []; }
    catch { return []; }
  }

  function salvar(lista) {
    localStorage.setItem(CHAVE, JSON.stringify(lista));
    desenhar();
  }

  function desenhar() {
    area.replaceChildren();
    ler().forEach((app) => {
      const icone = document.createElement('div');
      icone.className = 'desk-icon';
      icone.style.cssText = 'position:relative;pointer-events:auto;overflow-wrap:anywhere';
      icone.innerHTML = '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><path d="M3 4h18v16H3zM3 9h18"/></svg><br>';
      icone.append(app.name.replace(/\.(exe|bat|msi|lnk)$/i, ''));
      icone.onclick = async () => {
        const r = await window.phui.run(app.path);
        if (r.error) notify(r.error);
      };

      const remover = document.createElement('button');
      remover.textContent = '×';
      remover.title = 'Remover atalho';
      remover.style.cssText = 'position:absolute;top:0;right:0;border:0;background:#0008;color:white;cursor:pointer';
      remover.onclick = (e) => {
        e.stopPropagation();
        salvar(ler().filter((a) => a.path !== app.path));
      };
      icone.append(remover);
      area.append(icone);
    });
  }

  window.pinApp = (item) => {
    const lista = ler();
    if (lista.some((a) => a.path === item.path)) return notify('Esse atalho já existe.');
    salvar([...lista, { name: item.name, path: item.path }]);
    notify('Atalho criado na área de trabalho.');
  };

  desenhar();
})();
