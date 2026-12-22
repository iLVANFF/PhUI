const { app, dialog } = require('electron');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Log ao lado do PhUI.exe; se não der para escrever, usa a pasta temporária
let logFile = path.join(path.dirname(process.execPath), 'phui-log.txt');
try { fs.appendFileSync(logFile, ''); }
catch { logFile = path.join(os.tmpdir(), 'phui-log.txt'); }

function log(...parts) {
  const line = `[${new Date().toISOString()}] ${parts.join(' ')}\n`;
  try { fs.appendFileSync(logFile, line); } catch {}
}

log('--- INICIO ---');
log('Electron', process.versions.electron, 'Chrome', process.versions.chrome);
log('Sistema', os.release(), process.arch);

// Modo de compatibilidade para Wine/Proton
app.disableHardwareAcceleration();
app.commandLine.appendSwitch('no-sandbox');
app.commandLine.appendSwitch('disable-gpu');
app.commandLine.appendSwitch('disable-gpu-compositing');
app.commandLine.appendSwitch('in-process-gpu');

process.on('uncaughtException', (err) => {
  log('ERRO', err.stack || err);
  try { dialog.showErrorBox('PhUI - erro', String(err.stack || err)); } catch {}
});
process.on('unhandledRejection', (err) => log('PROMESSA', err?.stack || err));

app.on('ready', () => log('Electron pronto'));
app.on('child-process-gone', (_e, d) => log('PROCESSO CAIU', d.type, d.reason, d.exitCode));
app.on('render-process-gone', (_e, _wc, d) => log('TELA CAIU', d.reason, d.exitCode));
app.on('web-contents-created', (_e, wc) => {
  log('Janela criada');
  wc.on('did-finish-load', () => log('Interface carregada'));
  wc.on('did-fail-load', (_ev, code, desc, url) => log('FALHA AO CARREGAR', code, desc, url));
  wc.on('preload-error', (_ev, file, err) => log('ERRO PRELOAD', file, err.message));
});
app.on('quit', (_e, code) => log('Encerrado, codigo', code));

try { require('./main.js'); }
catch (err) { log('ERRO no main.js', err.stack || err); app.quit(); }
