(() => {
  const css = document.createElement('style');
  css.textContent = `
    .ap button{padding:8px 12px;margin:3px;border:1px solid #bbb;border-radius:4px;background:#fff;color:#222;cursor:pointer}
    .ap textarea,.ap input[type=text]{width:100%;padding:8px;font:14px sans-serif}
    .ap-calc{display:grid;grid-template-columns:repeat(4,1fr);max-width:320px}
    .ap-visor{grid-column:1/-1;text-align:right;font-size:30px;padding:10px;background:#fff;overflow:auto}
    .ap-mina{display:grid;grid-template-columns:repeat(9,30px);gap:2px}
    .ap .ap-mina button{width:30px;height:30px;padding:0;margin:0;background:#9bb7d4}
    .ap .ap-mina button.aberto{background:#fff}`;
  document.head.append(css);

  const el = (tag, texto, pai) => {
    const e = document.createElement(tag);
    if (texto) e.textContent = texto;
    pai?.append(e);
    return e;
  };
  const botao = (texto, pai, acao) => {
    const b = el('button', texto, pai);
    b.onclick = acao;
    return b;
  };
  const ler = (chave, padrao) => { try { return JSON.parse(localStorage.getItem(chave)) ?? padrao; } catch { return padrao; } };
  const gravar = (chave, v) => localStorage.setItem(chave, JSON.stringify(v));

  function criar(id, titulo) {
    const w = document.createElement('section');
    w.className = 'window';
    w.id = 'win-' + id;
    w.innerHTML = `<div class="titlebar"><span class="win-title">${titulo}</span><div class="win-controls"><button data-min>—</button><button data-max>□</button><button class="close" data-close>×</button></div></div><div class="content ap"></div>`;
    document.getElementById('startMenu').before(w);
    const fechar = () => w.classList.remove('show');
    w.querySelector('[data-min]').onclick = fechar;
    w.querySelector('[data-close]').onclick = fechar;
    w.querySelector('[data-max]').onclick = () => {
      const max = w.dataset.maxed === '1';
      Object.assign(w.style, max ? { left: '', top: '', width: '', height: '' } : { left: '0', top: '0', width: '100%', height: 'calc(100% - 48px)' });
      w.dataset.maxed = max ? '0' : '1';
    };
    const barra = w.querySelector('.titlebar');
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

    const atalho = el('button', titulo, document.querySelector('#startMenu .tiles'));
    atalho.className = 'tile';
    atalho.onclick = () => openWin(id);
    return w.querySelector('.content');
  }

  // Bloco de Notas
  const notas = criar('notas', 'Bloco de Notas');
  const texto = el('textarea', '', notas);
  texto.rows = 12;
  texto.value = ler('phui-notas', '');
  texto.oninput = () => gravar('phui-notas', texto.value);
  el('p', 'Salva sozinho dentro do PhUI.', notas);

  // Calculadora
  const calc = el('div', '', criar('calc', 'Calculadora'));
  calc.className = 'ap-calc';
  const visor = el('div', '0', calc);
  visor.className = 'ap-visor';
  let total = null, op = null, limpar = true;
  const contas = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
  ['C', '⌫', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '±', '0', ',', '='].forEach((t) => botao(t, calc, () => {
    const n = Number(visor.textContent.replace(',', '.'));
    const mostrar = (v) => { visor.textContent = Number.isFinite(v) ? String(+v.toPrecision(12)).replace('.', ',') : 'Erro'; };
    if (/\d/.test(t)) { visor.textContent = limpar ? t : visor.textContent + t; limpar = false; }
    else if (t === ',') { if (limpar) visor.textContent = '0,'; else if (!visor.textContent.includes(',')) visor.textContent += ','; limpar = false; }
    else if (t === 'C') { visor.textContent = '0'; total = op = null; limpar = true; }
    else if (t === '⌫') visor.textContent = visor.textContent.slice(0, -1) || '0';
    else if (t === '±') mostrar(-n);
    else if (t === '%') mostrar(n / 100);
    else {
      if (op && !limpar) { total = contas[op](total, n); mostrar(total); }
      else total = n;
      op = t === '=' ? null : t;
      limpar = true;
    }
  }));

  // Paint
  const paint = criar('paint', 'Paint');
  const cor = el('input', '', paint);
  cor.type = 'color';
  const traco = el('input', '', paint);
  traco.type = 'range'; traco.min = 1; traco.max = 30; traco.value = 4;
  const tela = document.createElement('canvas');
  tela.width = 600; tela.height = 340;
  tela.style.cssText = 'width:100%;background:#fff;touch-action:none;border:1px solid #bbb';
  const g = tela.getContext('2d');
  const branco = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 600, 340); };
  botao('Limpar', paint, branco);
  botao('Salvar PNG', paint, () => {
    const a = el('a');
    a.download = 'desenho.png';
    a.href = tela.toDataURL();
    a.click();
  });
  paint.append(tela);
  branco();
  let pintando = false;
  const ponto = (e) => [e.offsetX * 600 / tela.clientWidth, e.offsetY * 340 / tela.clientHeight];
  tela.onpointerdown = (e) => { pintando = true; tela.setPointerCapture(e.pointerId); g.beginPath(); g.moveTo(...ponto(e)); };
  tela.onpointermove = (e) => {
    if (!pintando) return;
    g.strokeStyle = cor.value; g.lineWidth = traco.value; g.lineCap = 'round';
    g.lineTo(...ponto(e)); g.stroke();
  };
  tela.onpointerup = () => { pintando = false; };

  // Fotos
  const fotos = criar('fotos', 'Fotos');
  const escolha = el('input', '', fotos);
  escolha.type = 'file'; escolha.accept = 'image/*'; escolha.multiple = true;
  let lista = [], atual = 0;
  const img = document.createElement('img');
  img.style.cssText = 'max-width:100%;max-height:60%;display:block;margin:8px auto';
  const ver = (i) => {
    if (!lista.length) return;
    atual = (i + lista.length) % lista.length;
    URL.revokeObjectURL(img.src);
    img.src = URL.createObjectURL(lista[atual]);
  };
  escolha.onchange = () => { lista = [...escolha.files]; ver(0); };
  botao('◀ Anterior', fotos, () => ver(atual - 1));
  botao('Próxima ▶', fotos, () => ver(atual + 1));
  fotos.append(img);

  // Relógio e cronômetro
  const rel = criar('relogio', 'Relógio');
  const hora = el('h2', '', rel);
  const crono = el('h2', '00:00.0', rel);
  let inicio = null, acumulado = 0;
  botao('Iniciar / Pausar', rel, () => {
    if (inicio === null) inicio = Date.now();
    else { acumulado += Date.now() - inicio; inicio = null; }
  });
  botao('Zerar', rel, () => { inicio = null; acumulado = 0; });
  setInterval(() => {
        if (!rel.closest('.window').classList.contains('show')) return;
    hora.textContent = new Date().toLocaleString('pt-BR');
    const t = (acumulado + (inicio === null ? 0 : Date.now() - inicio)) / 1000;
    crono.textContent = String(Math.floor(t / 60)).padStart(2, '0') + ':' + (t % 60).toFixed(1).padStart(4, '0');
  }, 100);

  // Tarefas
  const tar = criar('tarefas', 'Tarefas');
  const campo = el('input', '', tar);
  campo.type = 'text'; campo.placeholder = 'Nova tarefa e Enter';
  const itens = el('div', '', tar);
  let tarefas = ler('phui-tarefas', []);
  const desenhar = () => {
    gravar('phui-tarefas', tarefas);
    itens.replaceChildren();
    tarefas.forEach((t, i) => {
      const linha = el('div', '', itens);
      botao(t.ok ? '✓' : '○', linha, () => { t.ok = !t.ok; desenhar(); });
      el('span', t.nome, linha).style.textDecoration = t.ok ? 'line-through' : '';
      botao('×', linha, () => { tarefas.splice(i, 1); desenhar(); });
    });
  };
  campo.onkeydown = (e) => {
    if (e.key !== 'Enter' || !campo.value.trim()) return;
    tarefas.push({ nome: campo.value.trim(), ok: false });
    campo.value = '';
    desenhar();
  };
  desenhar();

  // Campo Minado 9x9
  const mina = criar('minas', 'Campo Minado');
  let bandeira = false;
  const modo = botao('Modo: abrir', mina, () => { bandeira = !bandeira; modo.textContent = bandeira ? 'Modo: bandeira' : 'Modo: abrir'; });
  botao('Novo jogo', mina, () => novo());
  const grade = el('div', '', mina);
  grade.className = 'ap-mina';
  function novo() {
    grade.replaceChildren();
    const bombas = new Set();
    while (bombas.size < 10) bombas.add(Math.floor(Math.random() * 81));
    let abertas = 0, fim = false;
    const casas = Array.from({ length: 81 }, (_, i) => botao('', grade, () => {
      if (fim) return;
      const c = casas[i];
      if (bandeira) { if (!c.disabled) c.textContent = c.textContent ? '' : '⚑'; return; }
      if (c.textContent === '⚑') return;
      if (bombas.has(i)) {
        fim = true;
        bombas.forEach((b) => { casas[b].textContent = '✹'; });
        return notify('Boom! Tente de novo.');
      }
      abrir(i);
      if (abertas === 71) { fim = true; notify('Você venceu o Campo Minado!'); }
    }));
    function abrir(i) {
      const c = casas[i];
      if (c.disabled) return;
      c.disabled = true; c.className = 'aberto'; abertas++;
      const viz = [];
      for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
        const l = Math.floor(i / 9) + y, k = (i % 9) + x;
        if (l >= 0 && l < 9 && k >= 0 && k < 9) viz.push(l * 9 + k);
      }
      const n = viz.filter((v) => bombas.has(v)).length;
      c.textContent = n || '';
      if (!n) viz.forEach(abrir);
    }
  }
  novo();
})();
