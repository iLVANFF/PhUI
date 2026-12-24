(() => {
  const area = document.querySelector('#win-files .content');
  const PASTA = '<path fill="#f7c64b" d="M2 5h7l2 2h11v12H2z"/>';
  const ARQUIVO = '<path fill="none" stroke="#555" stroke-width="1.8" d="M6 2h8l4 4v16H6zM14 2v4h4"/>';
  const PROGRAMA = /\.(exe|bat|msi|lnk)$/i;
  const TEXTO = /\.(txt|log|md|json|ini|cfg|xml|csv|js|css|html)$/i;
  let copiado = null; // { caminho, mover }

  const estilo = document.createElement('style');
  estilo.textContent = `
    #win-files .content{padding:0;user-select:none}
    .fx-barra{position:sticky;top:0;background:#f3f3f3;border-bottom:1px solid #ccc;padding:6px}
    .fx-barra button{border:0;background:none;padding:6px 12px;cursor:pointer;color:#222}
    .fx-caminho{background:#fff;border:1px solid #ccc;padding:5px 8px;margin-top:4px;overflow-wrap:anywhere}
    .fx-item{display:grid;grid-template-columns:22px 1fr 90px;gap:6px;align-items:center;padding:7px 10px;cursor:pointer;overflow-wrap:anywhere}
    .fx-item:hover{background:#cce8ff}
    .fx-editor{width:100%;height:65%;border:0;padding:8px;font:13px Consolas,monospace;user-select:text;resize:none}
    .fx-menu{position:fixed;z-index:1000;background:#fff;color:#222;border:1px solid #aaa;box-shadow:3px 3px 10px #0006;min-width:170px;padding:4px 0}
    .fx-menu div{padding:7px 24px;cursor:pointer}
    .fx-menu div:hover{background:#0078d7;color:#fff}`;
  document.head.append(estilo);

  function novo(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  }

  const fecharMenu = () => document.querySelector('.fx-menu')?.remove();
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.fx-menu')) fecharMenu(); });

  function menu(x, y, opcoes) {
    fecharMenu();
    const m = novo('div', 'fx-menu');
    opcoes.forEach(([texto, acao]) => {
      const op = novo('div', '', texto);
      op.onclick = () => { fecharMenu(); acao(); };
      m.append(op);
    });
    document.body.append(m);
    m.style.left = Math.min(x, innerWidth - m.offsetWidth - 4) + 'px';
    m.style.top = Math.max(0, Math.min(y, innerHeight - m.offsetHeight - 52)) + 'px';
  }

  function comMenu(el, tocar, opcoes) {
    let tempo, segurou = false, x = 0, y = 0;
    const parar = () => clearTimeout(tempo);
    el.onpointerdown = (e) => {
      segurou = false; x = e.clientX; y = e.clientY;
      if (e.button === 0) tempo = setTimeout(() => { segurou = true; menu(x, y, opcoes); }, 600);
    };
    el.onpointermove = (e) => { if (Math.hypot(e.clientX - x, e.clientY - y) > 10) parar(); };
    el.onpointerup = el.onpointerleave = el.onpointercancel = parar;
    el.onclick = () => { if (!segurou) tocar(); };
    el.oncontextmenu = (e) => {
      e.preventDefault(); e.stopPropagation(); parar();
      menu(e.clientX, e.clientY, opcoes);
    };
  }

  function topo(caminho, botoes) {
    const barra = novo('div', 'fx-barra');
    botoes.forEach(([texto, acao]) => {
      const b = novo('button', '', texto);
      b.onclick = acao;
      barra.append(b);
    });
    barra.append(novo('div', 'fx-caminho', caminho));
    area.replaceChildren(barra);
    area.scrollTop = 0;
    area.oncontextmenu = null;
  }

  function item(nome, pasta, tipo) {
    const div = novo('div', 'fx-item');
    div.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24">${pasta ? PASTA : ARQUIVO}</svg>`;
    div.append(novo('span', '', nome), novo('span', '', tipo));
    area.append(div);
    return div;
  }

  function pedirNome(inicial, confirmar) {
    area.querySelector('.fx-nome')?.remove();
    const caixa = novo('div', 'fx-nome');
    const campo = novo('input');
    campo.value = inicial;
    campo.placeholder = 'Nome';
    const ok = novo('button', '', 'OK');
    const nao = novo('button', '', 'Cancelar');
    ok.onclick = () => confirmar(campo.value);
    nao.onclick = () => caixa.remove();
    campo.onkeydown = (e) => { if (e.key === 'Enter') confirmar(campo.value); };
    caixa.append(campo, ok, nao);
    area.querySelector('.fx-barra').append(caixa);
    campo.focus();
  }

  async function concluir(promessa, pasta) {
    const r = await promessa;
    if (r.error) return notify(r.error);
    if (!r.cancelado) abrir(pasta);
  }

  async function colar(pasta) {
    if (!copiado) return notify('Nada para colar.');
    const { caminho, mover } = copiado;
    notify('Colando, aguarde...');
    const r = await window.phui.paste(caminho, pasta, mover);
    if (r.error) return notify(r.error);
    if (mover) copiado = null;
    notify('Pronto.');
    abrir(pasta);
  }

  async function inicio() {
    const locais = await window.phui.roots();
    topo('Este PhUI', []);
    locais.forEach((l) => { item(l.name, true, 'Local').onclick = () => abrir(l.path); });
  }

  async function abrir(dir) {
    const r = await window.phui.list(dir);
    const nova = () => pedirNome('', (n) => concluir(window.phui.mkdir(r.path, n), r.path));
    topo(r.path, [
      ['⌂ Início', inicio],
      ['↑ Acima', () => (r.parent ? abrir(r.parent) : inicio())],
      ['+ Nova pasta', nova],
      ['📋 Colar', () => colar(r.path)]
    ]);
    if (r.error) return area.append('Não foi possível abrir: ' + r.error);
    area.oncontextmenu = (e) => {
      e.preventDefault();
      menu(e.clientX, e.clientY, [['Colar', () => colar(r.path)], ['Nova pasta', nova], ['Atualizar', () => abrir(r.path)]]);
    };
    if (!r.items.length) area.append('Pasta vazia');
    r.items.forEach((i) => {
      const entrar = () => (i.dir ? abrir(i.path) : ver(i, r.path));
      const marcar = (mover) => {
        copiado = { caminho: i.path, mover };
        notify('Agora abra o destino e toque em Colar.');
      };
      const opcoes = [['Abrir', entrar]];
      if (!i.dir && TEXTO.test(i.name)) opcoes.push(['Editar', entrar]);
      if (!i.dir && PROGRAMA.test(i.name)) opcoes.push(['Criar atalho', () => window.pinApp(i)]);
      opcoes.push(
        ['Copiar', () => marcar(false)],
        ['Recortar', () => marcar(true)],
        ['Renomear', () => pedirNome(i.name, (n) => concluir(window.phui.rename(i.path, n), r.path))],
        ['Excluir', () => concluir(window.phui.trash(i.path), r.path)]
      );
      const tipo = i.dir ? 'Pasta' : PROGRAMA.test(i.name) ? 'Programa' : 'Arquivo';
      comMenu(item(i.name, i.dir, tipo), entrar, opcoes);
    });
  }

  async function ver(arq, pasta) {
    if (PROGRAMA.test(arq.name)) {
      const res = await window.phui.run(arq.path);
      if (res.error) notify(res.error);
      return;
    }
    const midia = /\.(mp4|webm|m4v)$/i.test(arq.name) ? 'video' : /\.(mp3|wav|ogg|m4a)$/i.test(arq.name) ? 'audio' : null;
    const r = midia ? {} : await window.phui.open(arq.path);
    const voltar = () => abrir(pasta);
    if (r.type === 'text') return editar(arq, r.data, voltar);
    topo(arq.name, [['← Voltar', voltar]]);
    if (r.error) return area.append(r.error);
    const el = novo(midia || 'img');
    if (midia) {
      el.controls = true;
      el.src = 'file:///' + encodeURI(arq.path.replace(/\\/g, '/')).replace(/#/g, '%23').replace(/\?/g, '%3F');
    } else el.src = r.data;
    el.style.cssText = 'max-width:100%;padding:8px';
    area.append(el);
  }

  function editar(arq, conteudo, voltar) {
    const campo = novo('textarea', 'fx-editor');
    campo.value = conteudo;
    let salvo = campo.value;
    let avisou = false;
    const windows = conteudo.includes('\r\n');

    topo(arq.name, [
      ['← Voltar', () => {
        if (campo.value !== salvo && !avisou) {
          avisou = true;
          return notify('Não salvo. Toque em Voltar de novo para descartar.');
        }
        voltar();
      }],
      ['💾 Salvar', async () => {
        const texto = campo.value;
        const r = await window.phui.write(arq.path, windows ? texto.replace(/\n/g, '\r\n') : texto);
        if (r.error) return notify(r.error);
        salvo = texto;
        notify('Salvo.');
      }]
    ]);
    area.append(campo);
  }

  document.querySelectorAll('#win-files [data-close], #win-files [data-min]').forEach((b) =>
    b.addEventListener('click', () => area.querySelectorAll('video,audio').forEach((m) => m.pause())));

  if (window.phui) inicio();
  else topo('Erro: o preload.js não carregou', []);
})();
