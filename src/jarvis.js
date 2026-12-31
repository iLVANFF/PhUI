(() => {
  const w = document.createElement('section');
  w.className = 'window';
  w.id = 'win-jarvis';
  w.innerHTML = `<div class="titlebar"><span class="win-title">Jarvis</span><div class="win-controls"><button data-min>—</button><button data-max>□</button><button class="close" data-close>×</button></div></div>
    <div class="content" style="background:#0b1020;color:#e8eefc;display:flex;flex-direction:column">
      <div class="jv-conversa" style="flex:1;overflow:auto"></div>
      <input class="jv-campo" placeholder="Ex.: abre a calculadora" style="padding:10px;border-radius:8px;border:1px solid #f97316;background:#111827;color:#fff">
    </div>`;
  document.getElementById('startMenu').before(w);

  const $ = (s) => w.querySelector(s);
  const simples = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  function falar(texto, eu) {
    const p = document.createElement('p');
    p.textContent = (eu ? 'Você: ' : 'Jarvis: ') + texto;
    p.style.color = eu ? '#93c5fd' : '#fdba74';
    $('.jv-conversa').append(p);
    p.scrollIntoView();
  }

  const JANELAS = [
    ['explorador|arquivos', 'files'], ['configurac', 'settings'], ['watcher', 'watcher'], ['sobre|este phui', 'about'],
    ['bloco|notas', 'notas'], ['calculadora', 'calc'], ['paint|desenh', 'paint'], ['fotos', 'fotos'],
    ['relogio', 'relogio'], ['tarefas', 'tarefas'], ['campo minado', 'minas'], ['musica', 'musica']
  ];
  const botaoMusica = (n) => document.querySelectorAll('#win-musica .ms-botoes button')[n]?.click();

  async function entender(frase) {
    const t = simples(frase).replace(/^jarvis[,\s]*/, '');

    if (/que horas/.test(t)) return 'São ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.';
    if (/que dia|data de hoje/.test(t)) return 'Hoje é ' + new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) + '.';
    if (/tema escuro/.test(t)) { document.getElementById('darkTheme').click(); return 'Fundo escuro aplicado.'; }
    if (/tema azul/.test(t)) { document.getElementById('blueTheme').click(); return 'Fundo azul aplicado.'; }
    if (/(pausa|para|toca|continua).*musica/.test(t)) { openWin('musica'); botaoMusica(1); return 'Feito.'; }
    if (/proxima/.test(t)) { botaoMusica(2); return 'Próxima faixa.'; }
    if (/sistema|status|como voce esta/.test(t)) {
      const s = await window.phui.status();
      return `Ligado há ${Math.round(s.segundos / 60)} min, usando ${s.memoria} MB.`;
    }

    const pedido = t.match(/^(abr[ae]|abrir|inicia[r]?|fecha[r]?)\s+(?:(?:o|a|os|as)\s+)?(.+)$/);
    if (pedido) {
      const [, verbo, alvo] = pedido;
      const janela = JANELAS.find(([nomes]) => new RegExp(nomes).test(alvo));
      if (verbo.startsWith('fecha')) {
        if (!janela) return 'Só consigo fechar as janelas do PhUI.';
        document.querySelector(`#win-${janela[1]} [data-close]`).click();
        return 'Fechado.';
      }
      if (janela) { openWin(janela[1]); return 'Abrindo.'; }

      const programas = await window.phui.installed();
      const achado = programas.find((p) => simples(p.name).includes(alvo));
      if (achado) {
        const r = await window.phui.run(achado.path);
        return r.error || 'Pedido enviado.';
      }
      return `Não encontrei "${alvo}".`;
    }
    return 'Ainda não entendi. Tente: abre o explorador, fecha o paint, que horas são, toca música, próxima, tema escuro ou status do sistema.';
  }

  $('.jv-campo').onkeydown = async (e) => {
    const campo = e.target;
    const frase = campo.value.trim();
    if (e.key !== 'Enter' || !frase) return;
    campo.value = '';
    falar(frase, true);
    try { falar(await entender(frase)); }
    catch { falar('Algo deu errado nesse comando.'); }
  };
  falar('Às suas ordens, Ilvan.');

  // Janela
  const esconder = () => w.classList.remove('show');
  $('[data-min]').onclick = esconder;
  $('[data-close]').onclick = esconder;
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

  const bloco = document.createElement('button');
  bloco.className = 'tile';
  bloco.textContent = 'Jarvis';
  bloco.onclick = () => { openWin('jarvis'); $('.jv-campo').focus(); };
  document.querySelector('#startMenu .tiles').prepend(bloco);
})();
