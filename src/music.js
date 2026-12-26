(() => {
  const css = document.createElement('style');
  css.textContent = `
    #win-musica .content{background:#111827;color:#fff;text-align:center}
    .ms-capa{font-size:64px;color:#38bdf8}
    .ms-nome{margin:6px 0;overflow-wrap:anywhere}
    .ms-barra{width:100%}
    #win-musica .content button{margin:4px;padding:10px 14px;border:0;border-radius:8px;background:#1f2937;color:#fff;cursor:pointer}
    #win-musica .content button.ativo{background:#2563eb}
    .ms-faixa{text-align:left;padding:8px;border-bottom:1px solid #243044;cursor:pointer;font-size:13px}
    .ms-faixa.tocando{color:#38bdf8}`;
  document.head.append(css);

  const w = document.createElement('section');
  w.className = 'window';
  w.id = 'win-musica';
  w.innerHTML = `<div class="titlebar"><span class="win-title">Música</span><div class="win-controls"><button data-min>—</button><button data-max>□</button><button class="close" data-close>×</button></div></div>
    <div class="content">
      <div class="ms-capa">♫</div>
      <div class="ms-nome">Nenhuma música</div>
      <input class="ms-barra" type="range" min="0" max="100" value="0">
      <div class="ms-tempo">0:00 / 0:00</div>
      <div class="ms-botoes"></div>
      <input type="file" accept="audio/*" multiple>
      <div class="ms-lista"></div>
    </div>`;
  document.getElementById('startMenu').before(w);

  const $ = (s) => w.querySelector(s);
  const audio = new Audio();
  let faixas = [], atual = 0, aleatorio = false, repetir = false, falhas = 0;

  function tocar(i) {
    if (!faixas.length) return notify('Escolha suas músicas primeiro.');
    atual = (i + faixas.length) % faixas.length;
    URL.revokeObjectURL(audio.src);
    audio.src = URL.createObjectURL(faixas[atual]);
    audio.play().catch(() => {});
    $('.ms-nome').textContent = faixas[atual].name;
    $('.ms-lista').querySelectorAll('.ms-faixa').forEach((f, n) => f.classList.toggle('tocando', n === atual));
  }

  function proxima() {
    if (!aleatorio || faixas.length < 2) return tocar(atual + 1);
    let n;
    do n = Math.floor(Math.random() * faixas.length); while (n === atual);
    tocar(n);
  }

  function botao(texto, acao) {
    const b = document.createElement('button');
    b.textContent = texto;
    b.onclick = () => acao(b);
    $('.ms-botoes').append(b);
    return b;
  }

  botao('Anterior', () => tocar(atual - 1));
  const play = botao('Tocar', () => {
    if (!audio.src) return tocar(0);
    audio.paused ? audio.play() : audio.pause();
  });
  botao('Próxima', proxima);
  botao('Aleatório', (b) => { aleatorio = !aleatorio; b.classList.toggle('ativo', aleatorio); });
  botao('Repetir', (b) => { repetir = !repetir; b.classList.toggle('ativo', repetir); });

  $('input[type=file]').onchange = (e) => {
    faixas = [...e.target.files];
    $('.ms-lista').replaceChildren(...faixas.map((f, i) => {
      const d = document.createElement('div');
      d.className = 'ms-faixa';
      d.textContent = f.name;
      d.onclick = () => tocar(i);
      return d;
    }));
    falhas = 0;
    if (faixas.length) tocar(0);
  };

  const tempo = (s) => `${Math.floor(s / 60) || 0}:${String(Math.floor(s % 60) || 0).padStart(2, '0')}`;
  audio.onplay = () => { play.textContent = 'Pausar'; };
  audio.onpause = () => { play.textContent = 'Tocar'; };
  audio.onplaying = () => { falhas = 0; };
  audio.ontimeupdate = () => {
    $('.ms-barra').value = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
    $('.ms-tempo').textContent = `${tempo(audio.currentTime)} / ${tempo(audio.duration)}`;
  };
  $('.ms-barra').oninput = (e) => {
    if (audio.duration) audio.currentTime = (e.target.value / 100) * audio.duration;
  };
  audio.onended = () => (repetir ? tocar(atual) : proxima());
  audio.onerror = () => {
    notify('Não foi possível tocar essa música.');
    if (++falhas < faixas.length) proxima();
  };

  // Janela
  const esconder = () => w.classList.remove('show');
  $('[data-min]').onclick = esconder;
  $('[data-close]').onclick = () => { audio.pause(); esconder(); };
  $('[data-max]').onclick = () => {
    const max = w.dataset.maxed === '1';
    Object.assign(w.style, max ? { left: '', top: '', width: '', height: '' } : { left: '0', top: '0', width: '100%', height: 'calc(100% - 48px)' });
    w.dataset.maxed = max ? '0' : '1';
  };
  const barra = $('.titlebar');
  let d = null;
  barra.onpointerdown = (e) => {
    if (e.target.closest('button')) return;
    d = { x: e.clientX - w.offsetLeft, y: e.clientY - w.offsetTop };
    w.style.zIndex = ++window.topZ;
    barra.setPointerCapture(e.pointerId);
  };
  barra.onpointermove = (e) => {
    if (!d) return;
    w.style.left = Math.max(0, e.clientX - d.x) + 'px';
    w.style.top = Math.max(0, Math.min(innerHeight - 90, e.clientY - d.y)) + 'px';
  };
  barra.onpointerup = () => { d = null; };

  // Menu Iniciar
  const bloco = document.createElement('button');
  bloco.className = 'tile';
  bloco.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z"/></svg>Música';
  bloco.onclick = () => openWin('musica');
  document.querySelector('#startMenu .tiles').append(bloco);
})();
