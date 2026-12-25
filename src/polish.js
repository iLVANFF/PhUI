(() => {
  const estilo = document.createElement('style');
  estilo.textContent = `
    .pl-canto{position:absolute;right:0;bottom:0;width:26px;height:26px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 50%,#8888 50%)}
    .pl-sino{border:0;background:none;color:#fff;cursor:pointer;vertical-align:middle;padding:4px 8px}
    .pl-central{position:absolute;right:0;bottom:48px;top:0;width:min(330px,90vw);background:#1f1f1ff5;z-index:2000;padding:14px;overflow:auto;display:none}
    .pl-central.open{display:block}
    .pl-aviso{background:#2d2d2d;border-radius:6px;padding:10px;margin:8px 0;font-size:13px}
    .pl-aviso small{display:block;color:#999;margin-top:4px}`;
  document.head.append(estilo);

  // Redimensionar janelas
  document.querySelectorAll('.window').forEach((janela) => {
    const canto = document.createElement('div');
    canto.className = 'pl-canto';
    janela.append(canto);
    let inicio = null;
    canto.onpointerdown = (e) => {
      inicio = { x: e.clientX, y: e.clientY, l: janela.offsetWidth, a: janela.offsetHeight };
      janela.style.left = janela.offsetLeft + 'px';
      janela.style.top = janela.offsetTop + 'px';
      janela.style.zIndex = ++window.topZ;
      janela.dataset.maxed = '0';
      canto.setPointerCapture(e.pointerId);
    };
    canto.onpointermove = (e) => {
      if (!inicio) return;
      const largura = Math.min(innerWidth - janela.offsetLeft, inicio.l + e.clientX - inicio.x);
      const altura = Math.min(innerHeight - 48 - janela.offsetTop, inicio.a + e.clientY - inicio.y);
      janela.style.width = Math.max(260, largura) + 'px';
      janela.style.height = Math.max(180, altura) + 'px';
    };
    canto.onpointerup = canto.onpointercancel = () => { inicio = null; };
  });

  // Central de notificações
  const central = document.createElement('div');
  central.className = 'pl-central';
  const titulo = document.createElement('b');
  titulo.textContent = 'Notificações';
  const limpar = document.createElement('button');
  limpar.textContent = 'Limpar tudo';
  limpar.style.cssText = 'float:right;cursor:pointer';
  const lista = document.createElement('div');
  central.append(titulo, limpar, lista);
  document.getElementById('desktop').append(central);

  const sino = document.createElement('button');
  sino.className = 'pl-sino';
  const desenho = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 17V10a6 6 0 0112 0v7l2 2H4zM10 21h4"/></svg>';
  let novas = 0;
  const contar = () => { sino.innerHTML = desenho + (novas ? ` <b>${novas}</b>` : ''); };
  contar();
  document.querySelector('.tray').append(sino);

  sino.onclick = () => {
    central.classList.toggle('open');
    novas = 0;
    contar();
  };
  limpar.onclick = () => lista.replaceChildren();
  document.addEventListener('pointerdown', (e) => {
    if (!central.contains(e.target) && !sino.contains(e.target)) central.classList.remove('open');
  });

  const avisarAntes = window.notify;
  window.notify = (mensagem) => {
    avisarAntes(mensagem);
    const aviso = document.createElement('div');
    aviso.className = 'pl-aviso';
    aviso.textContent = mensagem;
    const hora = document.createElement('small');
    hora.textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    aviso.append(hora);
    lista.prepend(aviso);
    while (lista.children.length > 30) lista.lastChild.remove();
    if (!central.classList.contains('open')) { novas++; contar(); }
  };

  // Tela Este PhUI
  const sobre = document.querySelector('#win-about .content');
  sobre.innerHTML = `
    <h2>PhUI 1.0</h2>
    <p>Ambiente de desktop rodando pelo GameHub.</p>
    <p><b>Dispositivo:</b> POCO F7 · 12 GB RAM · 512 GB</p>
    <p><b>Recursos:</b> Explorador, atalhos, barra de tarefas, configurações, Phoenix Watcher e Repair.</p>
    <p class="status">Criado por Ilvan no celular, com GitHub.</p>`;
})();
