(() => {
  const janela = document.getElementById('win-files');
  const area = janela.querySelector('.content');
  Object.assign(janela.style, { left: '8%', top: '4%', width: 'min(900px,90vw)', height: '80vh' });

  // Ícones próprios do PhUI
  const svg = (c) => `<svg viewBox="0 0 32 32">${c}</svg>`;
  const pasta = (extra = '') => svg(`<path fill="#d97b16" d="M2 6h10l3 3h15v18H2z"/><path fill="#ffc247" d="M2 12h28v15H2z"/>${extra}`);
  const folha = (cor, marca) => svg(`<path fill="#fff" stroke="#8a94a6" d="M6 2h14l7 7v21H6z"/><path fill="#cfd6e2" d="M20 2v7h7z"/><rect x="9" y="14" width="15" height="12" rx="2" fill="${cor}"/><path fill="none" stroke="#fff" stroke-width="1.6" d="${marca}"/>`);
  const linhas = (d, cor = '#2b579a') => svg(`<path fill="none" stroke="${cor}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`);
  const I = {
    pasta: pasta(),
    docs: pasta('<path fill="#fff" d="M11 14h10v11H11z"/><path stroke="#2b6cb0" d="M13 17h6M13 20h6M13 23h4"/>'),
    down: pasta('<path fill="none" stroke="#166534" stroke-width="3" d="M16 13v10M11 19l5 5 5-5"/>'),
    imagens: pasta('<path fill="#2b8a6e" d="M10 25l5-8 3 4 2-2 4 6z"/>'),
    pessoal: pasta('<circle cx="16" cy="17" r="3" fill="#7c3aed"/><path fill="#7c3aed" d="M10 25q6-8 12 0z"/>'),
    disco: svg('<rect x="3" y="10" width="26" height="13" rx="3" fill="#94a3b8"/><rect x="3" y="17" width="26" height="6" rx="2" fill="#475569"/><circle cx="24" cy="20" r="1.6" fill="#4ade80"/>'),
    cd: svg('<circle cx="16" cy="16" r="13" fill="#a5b4fc"/><path fill="#f9a8d4" d="M16 16L27 9A13 13 0 0129 16z"/><circle cx="16" cy="16" r="4" fill="#fff" stroke="#6366f1"/>'),
    pc: svg('<rect x="3" y="5" width="26" height="18" rx="2" fill="#334155"/><rect x="6" y="8" width="20" height="12" fill="#38bdf8"/><path fill="#64748b" d="M12 23h8l2 5H10z"/>'),
    texto: folha('#2563eb', 'M12 18h9M12 22h7'),
    imagem: folha('#0d9488', 'M11 23l4-5 3 3 2-2 2 4'),
    musica: folha('#db2777', 'M15 23v-6l6-1v6M13 23h2M19 22h2'),
    video: folha('#7c3aed', 'M14 17l6 3-6 3z'),
    programa: svg('<rect x="3" y="5" width="26" height="22" rx="3" fill="#fff" stroke="#475569"/><path fill="#f97316" d="M3 8a3 3 0 013-3h20a3 3 0 013 3v3H3z"/><path fill="none" stroke="#2563eb" stroke-width="2" d="M9 17l4 3-4 3M16 23h7"/>'),
    zip: folha('#ca8a04', 'M16 15v2m0 2v2m0 2v2'),
    arquivo: folha('#64748b', 'M13 20h7')
  };
  const TIPOS = [
    [/\.(exe|bat|msi|lnk)$/i, 'programa', 'Programa'],
    [/\.(txt|log|md|json|ini|cfg|xml|csv|js|css|html)$/i, 'texto', 'Texto'],
    [/\.(png|jpe?g|gif|webp|bmp)$/i, 'imagem', 'Imagem'],
    [/\.(mp3|wav|ogg|m4a)$/i, 'musica', 'Música'],
    [/\.(mp4|webm|m4v)$/i, 'video', 'Vídeo'],
    [/\.(zip|7z|rar)$/i, 'zip', 'Compactado']
  ];
  const tipoDe = (i) => {
    if (i.dir) return ['pasta', 'Pasta'];
    const t = TIPOS.find(([r]) => r.test(i.name));
    return t ? [t[1], t[2]] : ['arquivo', 'Arquivo'];
  };
  const localDe = (nome) => (/X:/.test(nome) ? 'cd' : /Disco/.test(nome) ? 'disco'
    : { Documentos: 'docs', Downloads: 'down', Imagens: 'imagens' }[nome] || 'pessoal');

  const css = document.createElement('style');
  css.textContent = `
    #win-files .content{padding:0;overflow:hidden;display:flex;flex-direction:column;user-select:none;background:#fff;font-size:13px}
    .fx-acoes,.fx-nav,.fx-rodape{display:flex;gap:4px;padding:4px 8px;background:#f4f5f8;border-bottom:1px solid #d8dbe2;align-items:center}
    .fx-acoes{overflow-x:auto}
    .fx-acoes button,.fx-nav button{border:0;background:none;cursor:pointer;border-radius:6px;padding:4px 8px;color:#222}
    .fx-acoes button{display:flex;flex-direction:column;align-items:center;min-width:64px;font-size:12px}
    .fx-acoes button:hover,.fx-nav button:hover{background:#ffe8d6}
    .fx-acoes svg{width:22px;height:22px}.fx-nav svg{width:18px;height:18px}
    .fx-nav input{border:1px solid #cbd0da;border-radius:6px;padding:6px 8px;min-width:0}
    .fx-end{flex:1}.fx-busca{width:28%}
    .fx-meio{flex:1;display:flex;min-height:0}
    .fx-lado{width:150px;overflow:auto;border-right:1px solid #d8dbe2;background:#fafbfc;padding:4px}
    .fx-lado div{display:flex;gap:6px;align-items:center;padding:6px;border-radius:6px;cursor:pointer}
    .fx-lado svg,.fx-item svg{width:22px;height:22px;flex:none}
    .fx-lista{flex:1;overflow:auto}
    .fx-item,.fx-cab{display:grid;grid-template-columns:24px 1fr 90px;gap:8px;align-items:center;padding:5px 10px;overflow-wrap:anywhere}
    .fx-cab{position:sticky;top:0;background:#fff;border-bottom:1px solid #d8dbe2;color:#667;font-size:12px}
    .fx-item{cursor:pointer}.fx-item:hover,.fx-lado div:hover{background:#fff1e6}
    .fx-item.sel,.fx-lado div.sel{background:#ffd9bd}
    .fx-rodape{border:0;border-top:1px solid #d8dbe2;padding:3px 10px;color:#556;font-size:12px}
    .fx-editor{width:100%;height:100%;border:0;padding:8px;font:13px Consolas,monospace;user-select:text;resize:none}
    .fx-menu{position:fixed;z-index:1000;background:#fff;color:#222;border:1px solid #cbd0da;border-radius:8px;box-shadow:0 6px 20px #0004;min-width:170px;padding:4px}
    .fx-menu div{padding:7px 18px;cursor:pointer;border-radius:5px}.fx-menu div:hover{background:#ffd9bd}`;
  document.head.append(css);

  const novo = (tag, classe, texto) => {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto) e.textContent = texto;
    return e;
  };
  const botao = (pai, icone, texto, acao) => {
    const b = novo('button');
    b.innerHTML = icone;
    if (texto) b.append(texto);
    b.onclick = acao;
    pai.append(b);
  };

  const acoes = novo('div', 'fx-acoes');
  const nav = novo('div', 'fx-nav');
  const meio = novo('div', 'fx-meio');
  const lado = novo('div', 'fx-lado');
  const lista = novo('div', 'fx-lista');
  const rodape = novo('div', 'fx-rodape');
  const endereco = novo('input', 'fx-end');
  const busca = novo('input', 'fx-busca');
  busca.placeholder = 'Pesquisar';
  meio.append(lado, lista);
  area.replaceChildren(acoes, nav, meio, rodape);

  let atual = null, pai = null, selecionado = null, copiado = null, sujo = () => false;
  const antes = [], depois = [];

  const precisa = (f) => () => (selecionado ? f(selecionado) : notify('Toque em um item primeiro.'));
  const marcar = (i, mover) => { copiado = { caminho: i.path, mover }; notify('Abra o destino e toque em Colar.'); };
  async function concluir(promessa) {
    const r = await promessa;
    if (r.error) return notify(r.error);
    if (!r.cancelado) mostrar(atual);
  }
  async function colar() {
    if (!atual || !copiado) return notify('Nada para colar aqui.');
    notify('Colando, aguarde...');
    const r = await window.phui.paste(copiado.caminho, atual, copiado.mover);
    if (r.error) return notify(r.error);
    if (copiado.mover) copiado = null;
    mostrar(atual);
  }
  function pedirNome(inicial, confirmar) {
    lista.querySelector('.fx-nome')?.remove();
    const caixa = novo('div', 'fx-nome fx-nav');
    const campo = novo('input', 'fx-end');
    campo.value = inicial;
    campo.placeholder = 'Nome';
    campo.onkeydown = (e) => { if (e.key === 'Enter') confirmar(campo.value); };
    caixa.append(campo);
    botao(caixa, '', 'OK', () => confirmar(campo.value));
    botao(caixa, '', 'Cancelar', () => caixa.remove());
    lista.prepend(caixa);
    campo.focus();
  }
  const novaPasta = () => (atual ? pedirNome('', (n) => concluir(window.phui.mkdir(atual, n))) : notify('Abra um disco ou pasta.'));
  const renomear = (i) => pedirNome(i.name, (n) => concluir(window.phui.rename(i.path, n)));
  const excluir = (i) => concluir(window.phui.trash(i.path));

  botao(acoes, linhas('M11 11h15v17H11zM6 22V4h15'), 'Copiar', precisa((i) => marcar(i, false)));
  botao(acoes, linhas('M8 4l13 19M24 4L11 23M8 24a3 3 0 106 0 3 3 0 10-6 0M18 24a3 3 0 106 0 3 3 0 10-6 0'), 'Recortar', precisa((i) => marcar(i, true)));
  botao(acoes, linhas('M7 7h18v21H7zM12 4h8v6h-8z', '#b45309'), 'Colar', colar);
  botao(acoes, linhas('M8 8l16 16M24 8L8 24', '#dc2626'), 'Excluir', precisa(excluir));
  botao(acoes, linhas('M8 4h9l7 7v17H8zM16 15v8M12 19h8'), 'Renomear', precisa(renomear));
  botao(acoes, I.pasta, 'Nova pasta', novaPasta);

  function ir(destino) {
    if (sujo()) return;
    if (destino !== atual) { antes.push(atual); depois.length = 0; }
    mostrar(destino);
  }
  const passo = (de, para) => () => {
    if (!de.length || sujo()) return;
    para.push(atual);
    mostrar(de.pop());
  };
  botao(nav, linhas('M20 6L10 16l10 10'), '', passo(antes, depois));
  botao(nav, linhas('M12 6l10 10-10 10'), '', passo(depois, antes));
  botao(nav, linhas('M16 27V6M7 15l9-9 9 9', '#15803d'), '', () => { if (atual) ir(pai); });
  botao(nav, linhas('M25 11a10 10 0 10 1 8M26 4v8h-8'), '', () => { if (!sujo()) mostrar(atual); });
  nav.append(endereco, busca);
  endereco.onkeydown = (e) => { if (e.key === 'Enter') ir(endereco.value.trim() || null); };
  busca.oninput = () => lista.querySelectorAll('.fx-item').forEach((d) => {
    d.style.display = d.textContent.toLowerCase().includes(busca.value.toLowerCase()) ? '' : 'none';
  });

  const fecharMenu = () => document.querySelector('.fx-menu')?.remove();
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.fx-menu')) fecharMenu(); });
  function menu(x, y, opcoes) {
    fecharMenu();
    const m = novo('div', 'fx-menu');
    opcoes.forEach(([t, f]) => {
      const o = novo('div', '', t);
      o.onclick = () => { fecharMenu(); f(); };
      m.append(o);
    });
    document.body.append(m);
    m.style.left = Math.min(x, innerWidth - m.offsetWidth - 4) + 'px';
    m.style.top = Math.max(0, Math.min(y, innerHeight - m.offsetHeight - 52)) + 'px';
  }

  // Um toque seleciona, outro abre; segurar mostra o menu
  function ligar(el, item, abrirItem, opcoes) {
    let tempo, segurou = false, x = 0, y = 0;
    const parar = () => clearTimeout(tempo);
    const escolher = () => {
      lista.querySelectorAll('.sel').forEach((s) => s.classList.remove('sel'));
      el.classList.add('sel');
      selecionado = item;
    };
    el.onpointerdown = (e) => {
      segurou = false; x = e.clientX; y = e.clientY;
      if (e.button === 0) tempo = setTimeout(() => { segurou = true; escolher(); menu(x, y, opcoes); }, 600);
    };
    el.onpointermove = (e) => { if (Math.hypot(e.clientX - x, e.clientY - y) > 10) parar(); };
    el.onpointerup = el.onpointerleave = el.onpointercancel = parar;
    el.onclick = () => { if (!segurou) el.classList.contains('sel') ? abrirItem() : escolher(); };
    el.oncontextmenu = (e) => { e.preventDefault(); e.stopPropagation(); parar(); escolher(); menu(e.clientX, e.clientY, opcoes); };
  }

  function linha(icone, nome, tipo) {
    const d = novo('div', 'fx-item');
    d.innerHTML = I[icone];
    d.append(novo('span', '', nome), novo('span', '', tipo));
    lista.append(d);
    return d;
  }

  async function mostrar(destino) {
    const locais = await window.phui.roots();
    const r = destino ? await window.phui.list(destino) : null;
    atual = r ? r.path : null;
    pai = r ? r.parent : null;
    selecionado = null;
    sujo = () => false;
    endereco.value = atual || 'Este PhUI';
    busca.value = '';

    lado.replaceChildren();
    [{ name: 'Este PhUI', path: null }, ...locais].forEach((l) => {
      const d = novo('div', l.path === atual ? 'sel' : '');
      d.innerHTML = l.path ? I[localDe(l.name)] : I.pc;
      d.append(l.name);
      d.onclick = () => ir(l.path);
      lado.append(d);
    });

    const cab = novo('div', 'fx-cab');
    cab.append(novo('span'), novo('span', '', 'Nome'), novo('span', '', 'Tipo'));
    lista.replaceChildren(cab);
    lista.oncontextmenu = (e) => {
      e.preventDefault();
      menu(e.clientX, e.clientY, [['Colar', colar], ['Nova pasta', novaPasta], ['Atualizar', () => mostrar(atual)]]);
    };

    if (!r) {
      locais.forEach((l) => {
        const d = linha(localDe(l.name), l.name, /Disco/.test(l.name) ? 'Unidade' : 'Pasta');
        ligar(d, null, () => ir(l.path), [['Abrir', () => ir(l.path)]]);
      });
    } else if (r.error) {
      lista.append('Não foi possível abrir: ' + r.error);
    } else {
      r.items.forEach((i) => {
        const [icone, tipo] = tipoDe(i);
        const entrar = () => (i.dir ? ir(i.path) : ver(i));
        const opcoes = [['Abrir', entrar]];
        if (tipo === 'Programa') opcoes.push(['Criar atalho', () => window.pinApp(i)]);
        opcoes.push(['Copiar', () => marcar(i, false)], ['Recortar', () => marcar(i, true)],
          ['Renomear', () => renomear(i)], ['Excluir', () => excluir(i)]);
        ligar(linha(icone, i.name, tipo), i, entrar, opcoes);
      });
    }
    rodape.textContent = r && !r.error ? `${r.items.length} itens` : r ? '' : `${locais.length} locais`;
  }

  async function ver(arq) {
    const [icone] = tipoDe(arq);
    if (icone === 'programa') {
      const res = await window.phui.run(arq.path);
      if (res.error) notify(res.error);
      return;
    }
    const midia = icone === 'video' ? 'video' : icone === 'musica' ? 'audio' : null;
    const r = midia ? {} : await window.phui.open(arq.path);
    if (r.error) return notify(r.error);

    const barra = novo('div', 'fx-nav');
    let campo = null, salvo = '', avisou = false;
    botao(barra, '', '← Voltar', () => { if (!sujo()) mostrar(atual); });
    lista.replaceChildren(barra);
    lista.oncontextmenu = null;
    selecionado = null;
    rodape.textContent = arq.name;

    if (r.type === 'text') {
      campo = novo('textarea', 'fx-editor');
      campo.value = r.data;
      salvo = campo.value;
      const windows = r.data.includes('\r\n');
      botao(barra, '', 'Salvar', async () => {
        const texto = campo.value;
        const res = await window.phui.write(arq.path, windows ? texto.replace(/\n/g, '\r\n') : texto);
        if (res.error) return notify(res.error);
        salvo = texto;
        notify('Salvo.');
      });
      // Avisa uma vez antes de descartar o que não foi salvo
      sujo = () => {
        if (campo.value === salvo || avisou) return false;
        avisou = true;
        notify('Não salvo. Toque de novo para descartar.');
        return true;
      };
      lista.append(campo);
    } else {
      const el = novo(midia || 'img');
      if (midia) {
        el.controls = true;
        el.src = 'file:///' + encodeURI(arq.path.replace(/\\/g, '/')).replace(/#/g, '%23').replace(/\?/g, '%3F');
      } else el.src = r.data;
      el.style.cssText = 'max-width:100%;padding:8px';
      lista.append(el);
    }
  }

  janela.querySelectorAll('[data-close],[data-min]').forEach((b) =>
    b.addEventListener('click', () => area.querySelectorAll('video,audio').forEach((m) => m.pause())));

  if (window.phui) mostrar(null);
  else notify('Erro: o preload.js não carregou.');
})();
