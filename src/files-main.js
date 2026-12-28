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

// Colar (copiar ou mover) sem sobrescrever
ipcMain.handle('files:paste', (_e, origem, pasta, mover) => {
  const de = path.resolve(origem);
  const onde = path.resolve(pasta);
  if (mover && protegido(de)) return { error: 'Item protegido do sistema.' };
  if (path.dirname(de) === de) return { error: 'Não dá para copiar um disco inteiro.' };
  if ((onde + path.sep).toLowerCase().startsWith((de + path.sep).toLowerCase())) {
    return { error: 'Não dá para colar uma pasta dentro dela mesma.' };
  }

  let destino = path.join(onde, path.basename(de));
  if (mover && fs.existsSync(destino)) return { error: 'Já existe um item com esse nome.' };
  const { name, ext } = path.parse(de);
  for (let n = 1; fs.existsSync(destino); n++) {
    destino = path.join(onde, `${name} - Cópia${n > 1 ? ` (${n})` : ''}${ext}`);
  }

  const copiar = () => fs.promises.cp(de, destino, { recursive: true, force: false, errorOnExist: true });
  return tentar(async () => {
    if (!mover) return copiar();
    try {
      await fs.promises.rename(de, destino);
    } catch (erro) {
      if (erro.code !== 'EXDEV') throw erro;
      // Entre discos: copia e manda o original para a Lixeira
      await copiar();
      await shell.trashItem(de);
    }
  });
});

// Salvar texto editado
ipcMain.handle('files:write', (_e, arquivo, texto) => {
  if (protegido(arquivo)) return { error: 'Item protegido do sistema.' };
  if (!/\.(txt|log|md|json|ini|cfg|xml|csv|js|css|html)$/i.test(arquivo)) return { error: 'Tipo não editável.' };
  return tentar(async () => {
    const atual = await fs.promises.readFile(arquivo, 'utf8');
    if (atual.includes('\uFFFD')) throw new Error('codificação diferente, para não estragar o arquivo');
    await fs.promises.writeFile(arquivo, texto, 'utf8');
  });
});

// Tamanho e data dos itens de uma pasta
ipcMain.handle('files:info', async (_e, pasta) => {
  const info = {};
  try {
    for (const nome of await fs.promises.readdir(pasta)) {
      try {
        const s = await fs.promises.stat(path.join(pasta, nome));
        info[nome] = { tamanho: s.isDirectory() ? null : s.size, data: s.mtimeMs };
      } catch {}
    }
  } catch {}
  return info;
});

// Novo arquivo de texto, sem sobrescrever
ipcMain.handle('files:newfile', (_e, pasta, nome) => {
  if (!nomeValido(nome)) return { error: 'Nome inválido.' };
  let final = nome.trim();
  if (!path.extname(final)) final += '.txt';
  const destino = path.join(pasta, final);
  if (fs.existsSync(destino)) return { error: 'Já existe um item com esse nome.' };
  return tentar(() => fs.promises.writeFile(destino, '', { flag: 'wx' }));
});
