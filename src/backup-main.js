const { ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');

// D: costuma ser a pasta Download do celular
const pasta = () => (fs.existsSync('D:\\')
  ? 'D:\\PhUI-Backup'
  : path.join(path.dirname(process.execPath), 'PhUI-Backup'));

const NOME = /^phui-backup-[\d-]+\.json$/;

ipcMain.handle('backup:save', async (_e, dados) => {
  try {
    await fs.promises.mkdir(pasta(), { recursive: true });
    const quando = new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 19).replace(/[T:]/g, '-');
    const arquivo = path.join(pasta(), `phui-backup-${quando}.json`);
    await fs.promises.writeFile(arquivo, JSON.stringify(dados), { flag: 'wx' });
    return { arquivo };
  } catch (erro) {
    return { error: 'Não foi possível salvar: ' + (erro.code || erro.message) };
  }
});

ipcMain.handle('backup:list', async () => {
  try {
    const nomes = (await fs.promises.readdir(pasta())).filter((n) => NOME.test(n));
    return { pasta: pasta(), nomes: nomes.sort().reverse() };
  } catch {
    return { pasta: pasta(), nomes: [] };
  }
});

ipcMain.handle('backup:read', async (_e, nome) => {
  if (!NOME.test(nome)) return { error: 'Arquivo inválido.' };
  try {
    return { dados: JSON.parse(await fs.promises.readFile(path.join(pasta(), nome), 'utf8')) };
  } catch {
    return { error: 'Esse backup está danificado ou não pôde ser lido.' };
  }
});
