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
