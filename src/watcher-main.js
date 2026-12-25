const { app, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');
const os = require('os');

const inicio = Date.now();
const quedas = [];

const logs = () => [
  path.join(app.getPath('userData'), 'phui-diagnostics.log'),
  path.join(path.dirname(process.execPath), 'phui-log.txt'),
  path.join(os.tmpdir(), 'phui-log.txt')
].filter((f) => fs.existsSync(f));

function registrar(texto) {
  try {
    fs.appendFileSync(path.join(app.getPath('userData'), 'phui-diagnostics.log'),
      `[${new Date().toISOString()}] [WATCHER] ${texto}\n`);
  } catch {}
}

// Recuperação automática: recarrega a tela se ela cair (no máximo 3 vezes em 10 min)
app.on('render-process-gone', (_e, conteudo, detalhe) => {
  if (detalhe.reason === 'clean-exit') return;
  const agora = Date.now();
  while (quedas.length && agora - quedas[0] > 600000) quedas.shift();
  if (quedas.length >= 3) return registrar('ERRO tela caiu várias vezes; recuperação parada');
  quedas.push(agora);
  registrar(`ERRO tela caiu (${detalhe.reason}); recarregando`);
  setTimeout(() => { if (!conteudo.isDestroyed()) conteudo.reload(); }, 1000);
});

ipcMain.on('watcher:erro', (_e, texto) => registrar('ERRO ' + String(texto).slice(0, 500)));

ipcMain.handle('watcher:status', () => {
  const erros = logs().flatMap((f) => {
    try {
      return fs.readFileSync(f, 'utf8').slice(-50000).split('\n')
        .filter((l) => /ERRO|FATAL|ERROR|CAIU|FALHA|CRASH|GONE|PROMESSA/.test(l));
    } catch { return []; }
  });
  return {
    segundos: Math.round((Date.now() - inicio) / 1000),
    memoria: Math.round(app.getAppMetrics().reduce((t, p) => t + p.memory.workingSetSize, 0) / 1024),
    quedas: quedas.length,
    erros: erros.sort().slice(-30).reverse()
  };
});

ipcMain.handle('repair:check', () => {
  const nomes = ['index.html', 'preload.js', 'icons.js', 'explorer.js', 'shortcuts.js',
    'taskbar.js', 'settings.js', 'apps-main.js', 'files-main.js'];
  const resultado = nomes.map((n) => ({ nome: n, ok: fs.existsSync(path.join(__dirname, n)) }));
  let koffi = true;
  try { require('koffi'); } catch { koffi = false; }
  resultado.push({ nome: 'koffi (restaurar janelas)', ok: koffi });
  return resultado;
});

// Guarda o registro antigo como .old e começa um novo
ipcMain.handle('repair:limpar', () => {
  let limpos = 0;
  logs().forEach((f) => {
    try { fs.renameSync(f, f + '.old'); limpos++; } catch {}
  });
  return limpos;
});
