(() => {
  const janela = document.getElementById('win-watcher');
  const painel = janela.querySelector('.content');

  window.addEventListener('error', (e) => window.phui?.report(`Interface: ${e.message} (linha ${e.lineno})`));
  window.addEventListener('unhandledrejection', (e) => window.phui?.report('Interface: ' + (e.reason?.message || e.reason)));

  const estilo = document.createElement('style');
  estilo.textContent = `
    #win-watcher .content{background:#0f1623;color:#e8eefc;padding:16px}
    .wt-topo{display:flex;align-items:center;gap:12px;padding:14px;border-radius:12px;background:linear-gradient(120deg,#16324f,#1c1f3a)}
    .wt-topo svg{width:44px;height:44px;fill:none;stroke:var(--cor);stroke-width:1.8}
    .wt-topo b{display:block;font-size:19px}
    .wt-topo span{color:var(--cor);font-size:13px}
    .wt-cartoes{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}
    .wt-cartao{background:#18223a;border:1px solid #26324f;border-radius:10px;padding:12px;font-size:12px;color:#93a4c9}
    .wt-cartao b{display:block;font-size:22px;color:#fff;margin-top:4px}
    .wt-grafico{width:100%;height:50px;background:#18223a;border-radius:10px}
    .wt-botoes{display:flex;gap:8px;margin:12px 0}
    .wt-botoes button{flex:1;border:0;border-radius:8px;padding:11px;color:#fff;background:#2563eb;cursor:pointer}
    .wt-botoes button+button{background:#334155}
    .wt-linha{background:#18223a;border-left:3px solid #f59e0b;border-radius:6px;padding:8px 10px;margin:6px 0;font-size:12px;overflow-wrap:anywhere}`;
  document.head.append(estilo);

  painel.innerHTML = `
    <div class="wt-topo" style="--cor:#34d399">
      <svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5z"/><path d="M8 12l3 3 5-6"/></svg>
      <div><b>Phoenix Watcher</b><span>Verificando...</span></div>
    </div>
    <div class="wt-cartoes">
      <div class="wt-cartao">Tempo ligado<b data-v="tempo">–</b></div>
      <div class="wt-cartao">Memória do PhUI<b data-v="memoria">–</b></div>
      <div class="wt-cartao">Erros nesta sessão<b data-v="erros">–</b></div>
    </div>
    <svg class="wt-grafico" viewBox="0 0 100 30" preserveAspectRatio="none"><polyline fill="none" stroke="#38bdf8" stroke-width="1"/></svg>
    <div class="wt-botoes"><button data-a="reparar">Verificar e reparar</button><button data-a="limpar">Limpar registro</button></div>
    <div data-v="relatorio"></div>
    <p>Registro de erros</p>
    <div data-v="lista"></div>`;

  const v = (nome) => painel.querySelector(`[data-v="${nome}"]`);
  const historico = [];

  function linha(texto, cor) {
    const d = document.createElement('div');
    d.className = 'wt-linha';
    d.textContent = texto;
    if (cor) d.style.borderColor = cor;
    return d;
  }

  async function atualizar() {
    if (!window.phui || !janela.classList.contains('show')) return;
    const s = await window.phui.status();
    const inicio = Date.now() - (s.segundos + 2) * 1000;
    const novos = s.erros.filter((l) => Date.parse(l.slice(1, 25)) >= inicio).length;

    v('tempo').textContent = `${Math.floor(s.segundos / 60)}min ${s.segundos % 60}s`;
    v('memoria').textContent = `${s.memoria} MB`;
    v('erros').textContent = novos;

    const topo = painel.querySelector('.wt-topo');
    topo.style.setProperty('--cor', novos ? '#fbbf24' : '#34d399');
    topo.querySelector('span').textContent = novos ? 'Atenção: há erros registrados' : 'Tudo funcionando';

    historico.push(s.memoria);
    if (historico.length > 40) historico.shift();
    const maior = Math.max(...historico) * 1.2 || 1;
    painel.querySelector('polyline').setAttribute('points',
      historico.map((m, i) => `${(i * 100) / 39},${30 - (m / maior) * 30}`).join(' '));

    v('lista').replaceChildren(...(s.erros.length ? s.erros.map((e) => linha(e)) : [linha('Nenhum erro registrado.', '#34d399')]));
  }

  // Conserta configurações salvas que estejam corrompidas
  function repararDados() {
    const regras = {
      'phui-atalhos': Array.isArray,
      'phui-ocultos': Array.isArray,
      'phui-fundo': (d) => typeof d?.valor === 'string'
    };
    return Object.entries(regras).filter(([chave, valido]) => {
      const texto = localStorage.getItem(chave);
      if (texto === null) return false;
      try { if (valido(JSON.parse(texto))) return false; } catch {}
      localStorage.removeItem(chave);
      return true;
    }).map(([chave]) => chave);
  }

  painel.querySelector('[data-a="reparar"]').onclick = async () => {
    const itens = await window.phui.check();
    const consertados = repararDados();
    const faltando = itens.filter((i) => !i.ok);
    v('relatorio').replaceChildren(
      linha(faltando.length ? `Faltando: ${faltando.map((i) => i.nome).join(', ')}. Baixe o PhUI de novo.` : `${itens.length} componentes verificados: todos presentes.`, faltando.length ? '#f87171' : '#34d399'),
      linha(consertados.length ? `Configurações restauradas: ${consertados.join(', ')}. Reabra o PhUI.` : 'Configurações salvas: sem problemas.', '#34d399')
    );
  };

  painel.querySelector('[data-a="limpar"]').onclick = async () => {
    await window.phui.clearLogs();
    notify('Registro limpo.');
    atualizar();
  };

  setInterval(atualizar, 3000);
  janela.querySelector('.titlebar').addEventListener('click', atualizar);
})();
