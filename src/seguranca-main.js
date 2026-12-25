
const { app, session } = require('electron');

// A janela do PhUI só mostra o próprio PhUI
app.on('web-contents-created', (_e, conteudo) => {
  conteudo.on('will-navigate', (evento) => evento.preventDefault());
  conteudo.setWindowOpenHandler(() => ({ action: 'deny' }));
  conteudo.on('will-attach-webview', (evento) => evento.preventDefault());
});

// Nega pedidos de câmera, microfone, localização etc.
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_conteudo, _permissao, responder) => responder(false));
});
