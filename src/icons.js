// Mostra data e hora no fuso do Maranhão
['toLocaleTimeString', 'toLocaleDateString', 'toLocaleString'].forEach((nome) => {
  const original = Date.prototype[nome];
  Date.prototype[nome] = function (idioma, opcoes) {
    return original.call(this, idioma, { timeZone: 'America/Fortaleza', ...opcoes });
  };
});
(() => {
  const icones = {
    '📁': '<path fill="#f7c64b" stroke="none" d="M2 5h7l2 2h11v12H2z"/>',
    '⚙': '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
    '🖥': '<path d="M3 4h18v12H3zM8 21h8M12 16v5"/>',
    '🛡': '<path d="M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5z"/>',
    '🔊': '<path d="M4 9h4l5-4v14l-5-4H4zM16 8c2 2 2 6 0 8"/>',
    '⊞': '<path fill="currentColor" stroke="none" d="M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z"/>',
    '⌃': '<path d="M6 15l6-6 6 6"/>',
    '＋': '<path d="M12 4v16M4 12h16"/>',
    'ℹ': '<circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7v1"/>'
  };

  const estilo = document.createElement('style');
  estilo.textContent = '.ico{width:1.25em;height:1.25em;vertical-align:middle;fill:none;stroke:currentColor;stroke-width:1.8}.emoji .ico{width:36px;height:36px}.tile .ico{width:28px;height:28px;margin-bottom:6px}.start-btn .ico,.task .ico{width:22px;height:22px}';
  document.head.appendChild(estilo);

  const busca = /(📁|⚙|🖥|🛡|🔊|⊞|⌃|＋|ℹ)\uFE0F?/u;
  const andar = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const textos = [];
  while (andar.nextNode()) {
    const no = andar.currentNode;
    if (no.parentNode.tagName !== 'SCRIPT' && busca.test(no.nodeValue)) textos.push(no);
  }

  textos.forEach((no) => {
    const partes = no.nodeValue.split(new RegExp(busca, 'gu'));
    const novos = partes.map((parte) => {
      if (!icones[parte]) return document.createTextNode(parte);
      const caixa = document.createElement('span');
      caixa.innerHTML = `<svg class="ico" viewBox="0 0 24 24">${icones[parte]}</svg>`;
      return caixa.firstChild;
    });
    no.replaceWith(...novos);
  });
})();
