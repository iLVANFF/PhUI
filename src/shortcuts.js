(() => {
  const area = document.createElement('div');
  area.style.cssText = 'position:absolute;top:18px;left:110px;bottom:60px;display:flex;flex-direction:column;flex-wrap:wrap;align-content:flex-start;gap:12px;pointer-events:none';
  document.querySelector('.wallpaper').after(area);

  const ler = (chave) => { try { return JSON.parse(localStorage.getItem(chave)) || []; } catch { return []; } };
  const gravar = (chave, v) => localStorage.setItem(chave, JSON.stringify(v));
  let anterior = '';

  async function desenhar() {
    const ocultos = ler('phui-ocultos');
    const vistos = new Set();
    const apps = [...ler('phui-atalhos'), ...await window.phui.installed()]
      .filter((a) => !ocultos.includes(a.path) && !vistos.has(a.path) && vistos.add(a.path));
    const atual = JSON.stringify(apps);
    if (atual === anterior) return;
    anterior = atual;
    area.replaceChildren();

    apps.forEach((a) => {
      const icone = document.createElement('div');
      icone.className = 'desk-icon';
      icone.style.cssText = 'position:relative;pointer-events:auto;overflow-wrap:anywhere';
      const img = document.createElement('img');
      img.width = img.height = 36;
      window.phui.icon(a.path).then((dados) => { if (dados) img.src = dados; });
      icone.append(img, document.createElement('br'), a.name.replace(/\.(exe|bat|msi|lnk)$/i, ''));
      icone.onclick = async () => {
        const r = await window.phui.run(a.path);
        if (r.error) notify(r.error);
      };

      const x = document.createElement('button');
      x.textContent = '×';
      x.style.cssText = 'position:absolute;top:0;right:0;border:0;background:#0008;color:white';
      x.onclick = (e) => {
        e.stopPropagation();
        gravar('phui-atalhos', ler('phui-atalhos').filter((i) => i.path !== a.path));
        gravar('phui-ocultos', [...ler('phui-ocultos'), a.path]);
        desenhar();
      };
      icone.append(x);
      area.append(icone);
    });
  }

  window.pinApp = (item) => {
    gravar('phui-ocultos', ler('phui-ocultos').filter((p) => p !== item.path));
    gravar('phui-atalhos', [...ler('phui-atalhos').filter((a) => a.path !== item.path), { name: item.name, path: item.path }]);
    notify('Atalho criado na área de trabalho.');
    desenhar();
  };

  desenhar();
  setInterval(desenhar, 10000);
})();
