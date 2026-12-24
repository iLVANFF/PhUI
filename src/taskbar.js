(() => {
  const barra = document.querySelector('.taskbar');
  const tarefas = document.createElement('div');
  tarefas.style.cssText = 'display:flex;min-width:0;overflow:hidden';
  barra.insertBefore(tarefas, barra.querySelector('.tray'));
  const abertas = new Set();

  function desenhar() {
    tarefas.replaceChildren();
    abertas.forEach((janela) => {
      const b = document.createElement('button');
      b.className = 'task';
      b.textContent = janela.querySelector('.win-title').textContent;
      b.style.whiteSpace = 'nowrap';
      b.style.borderBottom = janela.classList.contains('show') ? '3px solid #4cc2ff' : '3px solid #666';
      b.onclick = () => {
        const naFrente = Number(janela.style.zIndex) === window.topZ;
        if (janela.classList.contains('show') && naFrente) janela.classList.remove('show');
        else {
          janela.classList.add('show');
          janela.style.zIndex = ++window.topZ;
        }
        desenhar();
      };
      tarefas.append(b);
    });
  }

  document.querySelectorAll('.window').forEach((janela) => {
    new MutationObserver(() => {
      if (janela.classList.contains('show')) abertas.add(janela);
      desenhar();
    }).observe(janela, { attributes: true, attributeFilter: ['class'] });

    janela.querySelector('[data-close]').addEventListener('click', () => {
      abertas.delete(janela);
      desenhar();
    });
  });

  // Programas instalados no Menu Iniciar
  const menuIniciar = document.getElementById('startMenu');
  menuIniciar.style.overflow = 'auto';
  const lista = document.createElement('div');
  menuIniciar.append(lista);

  document.getElementById('startBtn').addEventListener('click', async () => {
    if (!window.phui) return;
    const apps = await window.phui.installed();
    lista.replaceChildren();
    const titulo = document.createElement('div');
    titulo.className = 'start-head';
    titulo.style.marginTop = '18px';
    titulo.textContent = 'Programas';
    lista.append(titulo);

    apps.sort((a, b) => a.name.localeCompare(b.name)).forEach((app) => {
      const item = document.createElement('div');
      item.className = 'task';
      item.style.cssText = 'display:flex;align-items:center';
      item.textContent = app.name.replace(/\.lnk$/i, '');
      item.onclick = async () => {
        menuIniciar.classList.remove('open');
        const r = await window.phui.run(app.path);
        if (r.error) notify(r.error);
      };
      lista.append(item);
    });
  });
})();
// Programas de fora abertos pelo PhUI
(() => {
  const barra = document.querySelector('.taskbar');
  const externos = document.createElement('div');
  externos.style.cssText = 'display:flex;min-width:0;overflow:hidden';
  barra.insertBefore(externos, barra.querySelector('.tray'));
  let anterior = '';

  async function atualizar() {
    if (!window.phui) return;
    const programas = await window.phui.running();
    const atual = JSON.stringify(programas);
    if (atual === anterior) return;
    anterior = atual;
    externos.replaceChildren();
    programas.forEach((p) => {
      const b = document.createElement('button');
      b.className = 'task';
      b.textContent = p.nome;
      b.style.cssText = 'white-space:nowrap;border-bottom:3px solid #4cc2ff';
            b.onclick = async () => {
        const r = await window.phui.restore(p.pid);
        if (r.error) notify(r.error);
      };
      const x = document.createElement('button');
      x.className = 'task';
      x.textContent = '×';
      x.onclick = () => window.phui.close(p.pid);
      externos.append(b, x);
    });
  }

  setInterval(atualizar, 2000);
})();
