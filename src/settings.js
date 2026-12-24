(() => {
  const CHAVE = 'phui-fundo';
  const desktop = document.getElementById('desktop');
  const enfeite = document.querySelector('.wallpaper');
  const painel = document.querySelector('#win-settings .content');
  const AZUL = 'linear-gradient(135deg,#0879bd,#063c78 55%,#071c42)';
  const ESCURO = 'linear-gradient(135deg,#20242b,#090b10)';

  function aplicar(fundo) {
    desktop.style.background = fundo.valor;
    enfeite.style.display = fundo.imagem ? 'none' : '';
  }

  function salvar(valor, imagem = false) {
    const fundo = { valor, imagem };
    aplicar(fundo);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(fundo));
      notify('Fundo salvo.');
    } catch {
      notify('Não foi possível salvar o fundo.');
    }
  }

  function botao(texto, acao) {
    const b = document.createElement('button');
    b.textContent = texto;
    b.style.cssText = 'margin:4px;padding:8px 12px;cursor:pointer';
    b.onclick = acao;
    return b;
  }

  const escolha = document.createElement('input');
  escolha.type = 'file';
  escolha.accept = 'image/*';
  escolha.onchange = () => {
    const arquivo = escolha.files[0];
    if (!arquivo) return;
    const img = new Image();
    const endereco = URL.createObjectURL(arquivo);
    img.onload = () => {
      // Reduz a imagem para caber no armazenamento
      const escala = Math.min(1, 1600 / img.width);
      const tela = document.createElement('canvas');
      tela.width = img.width * escala;
      tela.height = img.height * escala;
      tela.getContext('2d').drawImage(img, 0, 0, tela.width, tela.height);
      salvar(`url(${tela.toDataURL('image/jpeg', 0.85)}) center / cover`, true);
      URL.revokeObjectURL(endereco);
    };
    img.onerror = () => notify('Essa imagem não abriu.');
    img.src = endereco;
  };

  const titulo = document.createElement('p');
  titulo.textContent = 'Escolher minha imagem de fundo:';
  painel.append(titulo, escolha, document.createElement('br'),
    botao('Verde', () => salvar('linear-gradient(135deg,#0f7b5a,#04291f)')),
    botao('Roxo', () => salvar('linear-gradient(135deg,#6b3fa0,#1b0b33)')));

  document.getElementById('blueTheme').addEventListener('click', () => salvar(AZUL));
  document.getElementById('darkTheme').addEventListener('click', () => salvar(ESCURO));

  try {
    const guardado = JSON.parse(localStorage.getItem(CHAVE));
    if (guardado) aplicar(guardado);
  } catch {}
})();
