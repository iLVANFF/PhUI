(() => {
  const painel = document.querySelector('#win-settings .content');
  const caixa = document.createElement('div');
  caixa.style.cssText = 'margin-top:18px;padding:14px;border-radius:10px;background:#1c1f3a;color:#fff';
  caixa.innerHTML = '<b style="color:#fb923c">Phoenix Backup</b><p>Salva atalhos, notas, tarefas e papel de parede.</p>';

  const botao = (texto, pai, acao) => {
    const b = document.createElement('button');
    b.textContent = texto;
    b.style.cssText = 'margin:4px;padding:9px 14px;border:0;border-radius:8px;background:#ea580c;color:#fff;cursor:pointer';
    b.onclick = acao;
    pai.append(b);
  };
  const lista = document.createElement('div');

  botao('Fazer backup', caixa, async () => {
    const dados = {};
    Object.keys(localStorage)
      .filter((k) => k.startsWith('phui-'))
      .forEach((k) => { dados[k] = localStorage.getItem(k); });
    const r = await window.phui.backupSave(dados);
    notify(r.error || 'Backup salvo em ' + r.arquivo);
  });

  botao('Restaurar', caixa, async () => {
    const r = await window.phui.backupList();
    lista.replaceChildren('Pasta: ' + r.pasta);
    if (!r.nomes.length) return lista.append(' (nenhum backup ainda)');
    const linhas = document.createElement('div');
    lista.append(linhas);
    r.nomes.forEach((nome) => botao(nome.replace('phui-backup-', '').replace('.json', ''), linhas, () => restaurar(nome)));
  });

  async function restaurar(nome) {
    if (!confirm('Restaurar este backup? Os dados atuais serão substituídos.')) return;
    const r = await window.phui.backupRead(nome);
    if (r.error) return notify(r.error);
    const itens = Object.entries(r.dados || {})
      .filter(([k, v]) => k.startsWith('phui-') && typeof v === 'string');
    if (!itens.length) return notify('Esse backup está vazio.');
    try {
      itens.forEach(([k, v]) => localStorage.setItem(k, v));
    } catch {
      return notify('Não coube tudo no armazenamento.');
    }
    location.reload();
  }

  caixa.append(lista);
  painel.append(caixa);
})();
