const { ipcMain, dialog, shell, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

const nomeValido = (n) => typeof n === 'string' && n.trim() !== '' && n !== '.' && n !== '..' && !/[\\/:*?"<>|]/.test(n);

// Não deixa mexer em discos inteiros nem nas pastas do sistema
function protegido(alvo) {
  const p = path.resolve(alvo).toLowerCase();
  return path.dirname(p) === p || /^[a-z]:\\(windows|program files( \(x86\))?|programdata|users)(\\[^\\]*)?$/.test(p)
    || /^[a-z]:\\windows\\/.test(p);
}

async function tentar(acao) {
  try { await acao(); return {}; }
  catch (erro) { return { error: 'Não foi possível: ' + (erro.code || erro.message) }; }
}

ipcMain.handle('files:mkdir', (_e, pasta, nome) => {
  if (!nomeValido(nome)) return { error: 'Nome inválido.' };
  return tentar(() => fs.promises.mkdir(path.join(pasta, nome.trim())));
});

ipcMain.handle('files:rename', (_e, alvo, nome) => {
  if (!nomeValido(nome)) return { error: 'Nome inválido.' };
  if (protegido(alvo)) return { error: 'Item protegido do sistema.' };
  const destino = path.join(path.dirname(alvo), nome.trim());
  if (fs.existsSync(destino)) return { error: 'Já existe um item com esse nome.' };
  return tentar(() => fs.promises.rename(alvo, destino));
});

ipcMain.handle('files:trash', async (evento, alvo) => {
  if (protegido(alvo)) return { error: 'Item protegido do sistema.' };
  const r = await dialog.showMessageBox(BrowserWindow.fromWebContents(evento.sender), {
    type: 'warning', title: 'PhUI',
    message: `Apagar ${path.basename(alvo)}?`,
    detail: 'O item será enviado para a Lixeira.',
    buttons: ['Cancelar', 'Apagar'], defaultId: 0, cancelId: 0
  });
  if (r.response !== 1) return { cancelado: true };
  return tentar(() => shell.trashItem(path.resolve(alvo)));
});
