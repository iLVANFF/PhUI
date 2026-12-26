process.env.MOZ_DISABLE_CONTENT_SANDBOX = '1';
const { app, ipcMain, shell } = require('electron');
const fs = require('fs');
const path = require('path');

function procurar(dir, nivel = 0, achados = []) {
  let itens = [];
  try { itens = fs.readdirSync(dir, { withFileTypes: true }); } catch { return achados; }
  for (const item of itens) {
    const completo = path.join(dir, item.name);
    if (item.isDirectory() && nivel < 3) procurar(completo, nivel + 1, achados);
    else if (/\.lnk$/i.test(item.name) && !/uninstall|desinstal/i.test(item.name)) {
      achados.push({ name: item.name, path: completo });
    }
  }
  return achados;
}

ipcMain.handle('apps:installed', () => {
  const menu = ['Microsoft', 'Windows', 'Start Menu', 'Programs'];
  const pastas = [
    path.join(process.env.ProgramData || 'C:\\ProgramData', ...menu),
    path.join(app.getPath('appData'), ...menu),
    path.join(process.env.PUBLIC || 'C:\\users\\Public', 'Desktop'),
    app.getPath('desktop')
  ];
  const unicos = new Map();
  pastas.flatMap((p) => procurar(p)).forEach((a) => unicos.set(a.name.toLowerCase(), a));
  return [...unicos.values()];
});

ipcMain.handle('apps:icon', async (_e, arquivo) => {
  let alvo = arquivo;
  try { if (/\.lnk$/i.test(arquivo)) alvo = shell.readShortcutLink(arquivo).target || arquivo; } catch {}
  try { return (await app.getFileIcon(alvo, { size: 'large' })).toDataURL(); } catch { return null; }
});
// Programas abertos pelo PhUI
const { dialog, BrowserWindow } = require('electron');
const { spawn } = require('child_process');
const rodando = new Map();

async function confirmar(evento, message, detail, botao) {
  const janela = BrowserWindow.fromWebContents(evento.sender);
  const r = await dialog.showMessageBox(janela, {
    type: 'warning', title: 'PhUI', message, detail,
    buttons: ['Cancelar', botao], defaultId: 0, cancelId: 0
  });
  return r.response === 1;
}

ipcMain.handle('apps:run', async (evento, arquivo) => {
  if (!/\.(exe|bat|msi|lnk)$/i.test(arquivo)) return { error: 'Tipo não executável.' };
  const nome = path.basename(arquivo).replace(/\.(exe|bat|msi|lnk)$/i, '');
  if (!await confirmar(evento, `Executar ${nome}?`, 'Só execute programas em que você confia.', 'Executar')) return {};

  let alvo = arquivo;
  let pasta = path.dirname(arquivo);
  let args = [];
  if (/\.lnk$/i.test(arquivo)) {
    try {
      const atalho = shell.readShortcutLink(arquivo);
      alvo = atalho.target;
      pasta = atalho.cwd || path.dirname(alvo);
      args = (atalho.args?.match(/"[^"]*"|\S+/g) || []).map((a) => a.replace(/"/g, ''));
    } catch {}
  }

    if (/\.lnk$/i.test(arquivo) && !/\.exe$/i.test(alvo)) {
    try {
      const dados = fs.readFileSync(arquivo);
      const busca = /[A-Z]:\\[^\0"<>|?*]+?\.exe/i;
      const achado = dados.toString('latin1').match(busca)
        || dados.toString('utf16le').match(busca)
        || dados.subarray(1).toString('utf16le').match(busca);
      if (achado) {
        alvo = achado[0];
        pasta = path.dirname(alvo);
      }
    } catch {}
    }
  if (!/\.exe$/i.test(alvo)) {
    const falha = await shell.openPath(arquivo);
    return falha ? { error: falha } : {};
  }
  if (/firefox\.exe$/i.test(alvo)) args.push('--wait-for-browser');
        if (/chrome\.exe$/i.test(alvo)) args.push('--no-sandbox', '--disable-gpu', '--disable-gpu-compositing', '--in-process-gpu', '--disable-features=RendererCodeIntegrity');

  return new Promise((resolve) => {
    const filho = spawn(alvo, args, { cwd: pasta, detached: true, stdio: 'ignore' });
    filho.once('error', () => resolve({ error: 'Não foi possível executar.' }));
    filho.once('spawn', () => {
      rodando.set(filho.pid, { nome, filho });
      filho.once('exit', () => rodando.delete(filho.pid));
      filho.unref();
      resolve({});
    });
  });
});

ipcMain.handle('apps:running', () => [...rodando].map(([pid, p]) => ({ pid, nome: p.nome })));

ipcMain.handle('apps:close', async (evento, pid) => {
  const programa = rodando.get(pid);
  if (programa && await confirmar(evento, `Fechar ${programa.nome}?`, 'O que não foi salvo pode ser perdido.', 'Fechar')) {
    programa.filho.kill();
  }
});

// Restaurar janelas de programas abertos
let api = null;

function carregarApi() {
  if (api) return api;
  const koffi = require('koffi');
  const user32 = koffi.load('user32.dll');
  koffi.proto('bool __stdcall EnumProc(void *hwnd, intptr_t lParam)');
  api = {
    enumerar: user32.func('bool __stdcall EnumWindows(EnumProc *cb, intptr_t lParam)'),
    visivel: user32.func('bool __stdcall IsWindowVisible(void *hwnd)'),
    minimizada: user32.func('bool __stdcall IsIconic(void *hwnd)'),
    mostrar: user32.func('bool __stdcall ShowWindow(void *hwnd, int cmd)'),
    frente: user32.func('bool __stdcall SetForegroundWindow(void *hwnd)'),
    titulo: user32.func('int __stdcall GetWindowTextLengthA(void *hwnd)'),
    classe: user32.func('int __stdcall GetClassNameA(void *hwnd, _Out_ uint8_t *nome, int max)'),
    processo: user32.func('uint32_t __stdcall GetWindowThreadProcessId(void *hwnd, _Out_ uint32_t *pid)')
  };
  return api;
}

ipcMain.handle('apps:restore', (_e, pid) => {
  const programa = rodando.get(pid);
  if (!programa) return { error: 'Programa não encontrado.' };
  try {
    const w = carregarApi();
    const firefox = /firefox/i.test(programa.nome);
    const achadas = [];
    w.enumerar((hwnd) => {
      if (!w.visivel(hwnd) || !w.titulo(hwnd)) return true;
      if (firefox) {
        const nome = Buffer.alloc(256);
        const tamanho = w.classe(hwnd, nome, 256);
        if (nome.toString('latin1', 0, tamanho) === 'MozillaWindowClass') achadas.push(hwnd);
      } else {
        const dono = [0];
        w.processo(hwnd, dono);
        if (dono[0] === pid) achadas.push(hwnd);
      }
      return true;
    }, 0);
    if (!achadas.length) return { error: 'Janela não encontrada.' };
    achadas.forEach((hwnd) => {
      if (w.minimizada(hwnd)) w.mostrar(hwnd, 9);
      w.frente(hwnd);
    });
    return {};
  } catch (erro) {
    return { error: 'Não foi possível restaurar: ' + erro.message };
  }
});
require('./files-main.js');
require('./watcher-main.js');
require('./seguranca-main.js');
