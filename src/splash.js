(() => {
  const css = document.createElement('style');
  css.textContent = `
    .sp{position:fixed;inset:0;z-index:5000;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,#16213d,#05070d 70%);color:#fff;transition:opacity .6s}
    .sp svg{width:120px;height:120px;animation:sp-brilho 1.4s ease-in-out infinite alternate}
    .sp h1{margin:14px 0 4px;font-size:42px;font-weight:300;letter-spacing:6px}
    .sp p{margin:0 0 26px;color:#8fa3c8}
    .sp-barra{width:220px;height:4px;background:#ffffff22;border-radius:4px;overflow:hidden}
    .sp-barra div{height:100%;width:0;background:linear-gradient(90deg,#f59e0b,#ef4444);animation:sp-carga 2.6s ease forwards}
    @keyframes sp-carga{to{width:100%}}
    @keyframes sp-brilho{from{filter:drop-shadow(0 0 4px #f59e0b)}to{filter:drop-shadow(0 0 22px #ef4444)}}`;
  document.head.append(css);

  const tela = document.createElement('div');
  tela.className = 'sp';
  tela.innerHTML = `
    <svg viewBox="0 0 100 100">
      <defs><linearGradient id="sp-fogo" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#ef4444"/><stop offset="1" stop-color="#fbbf24"/>
      </linearGradient></defs>
      <path fill="url(#sp-fogo)" d="M50 30C44 24 45 15 53 9c-1 6 6 8 5 15 8-6 20-8 36-20-3 19-14 26-24 29 7 1 14 0 20-3-6 14-18 18-28 19 4 3 9 4 14 3-6 8-13 10-19 10l6 30-13-19-13 19 6-30c-6 0-13-2-19-10 5 1 10 0 14-3C28 48 16 44 10 30c6 3 13 4 20 3C20 30 9 23 6 4c16 12 28 14 36 20z"/>
    </svg>
    <h1>PhUI</h1>
    <p>Iniciando...</p>
    <div class="sp-barra"><div></div></div>`;
  document.body.append(tela);

  let fechada = false;
  function fechar() {
    if (fechada) return;
    fechada = true;
    tela.style.opacity = '0';
    tela.style.pointerEvents = 'none';
    setTimeout(() => tela.remove(), 600);
  }
  tela.onclick = fechar; // toque para pular
  setTimeout(fechar, 2800);
})();
