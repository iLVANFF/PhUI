const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

let mainWindow;
const logDir = app.getPath("userData");
const logFile = path.join(logDir, "phui-diagnostics.log");

function log(level, message) {
  try {
    fs.appendFileSync(logFile, `[${new Date().toISOString()}] [${level}] ${message}\n`);
  } catch (_) {}
}

process.on("uncaughtException", (error) => {
  log("FATAL", error && error.stack ? error.stack : String(error));
});
process.on("unhandledRejection", (reason) => {
  log("ERROR", reason && reason.stack ? reason.stack : String(reason));
});

// Explorador: somente leitura
ipcMain.handle("fs:roots", () => {
  const roots = [];
  for (const [name, key] of [["Pasta pessoal", "home"], ["Documentos", "documents"], ["Downloads", "downloads"], ["Imagens", "pictures"]]) {
    try { roots.push({ name, path: app.getPath(key) }); } catch (_) {}
  }
  for (const letter of "CDEFGHIJKLMNOPQRSTUVWXYZ") {
    const drive = `${letter}:\\`;
    if (fs.existsSync(drive)) roots.push({ name: `Disco ${letter}:`, path: drive });
  }
  return roots;
});

ipcMain.handle("fs:list", async (_event, dir) => {
  const current = path.resolve(dir);
  const parent = path.dirname(current) === current ? null : path.dirname(current);
  try {
    const entries = await fs.promises.readdir(current, { withFileTypes: true });
    const items = entries
      .map((e) => ({ name: e.name, dir: e.isDirectory(), path: path.join(current, e.name) }))
      .sort((a, b) => b.dir - a.dir || a.name.localeCompare(b.name));
    return { path: current, parent, items };
  } catch (error) {
    log("EXPLORER", error.message);
    return { path: current, parent, error: error.code || error.message };
  }
});
ipcMain.handle("fs:open", async (_event, file) => {
  const ext = path.extname(file).slice(1).toLowerCase();
  const images = { png: "png", jpg: "jpeg", jpeg: "jpeg", gif: "gif", webp: "webp", bmp: "bmp" };
  const texts = ["txt", "log", "md", "json", "ini", "cfg", "xml", "csv", "js", "css", "html"];
  if (!images[ext] && !texts.includes(ext)) return { error: "Tipo de arquivo ainda não suportado." };
  try {
    const { size } = await fs.promises.stat(file);
    if (size > (images[ext] ? 10 : 1) * 1024 * 1024) return { error: "Arquivo grande demais para abrir." };
    if (images[ext]) {
      const base64 = await fs.promises.readFile(file, "base64");
      return { type: "image", data: `data:image/${images[ext]};base64,${base64}` };
    }
    return { type: "text", data: await fs.promises.readFile(file, "utf8") };
  } catch (error) {
    log("EXPLORER", error.message);
    return { error: "Não foi possível abrir o arquivo." };
  }
});
ipcMain.handle("fs:run", async (_event, file) => {
  const { dialog, shell } = require("electron");
  const { spawn } = require("child_process");
  const ext = path.extname(file).toLowerCase();
  if (![".exe", ".bat", ".msi", ".lnk"].includes(ext)) return { error: "Tipo não executável." };

  const answer = await dialog.showMessageBox(mainWindow, {
    type: "warning",
    title: "PhUI",
    message: `Executar ${path.basename(file)}?`,
    detail: "Só execute programas de fontes em que você confia.",
    buttons: ["Cancelar", "Executar"],
    defaultId: 0,
    cancelId: 0
  });
  if (answer.response !== 1) return {};

  if (ext === ".exe") {
    return new Promise((resolve) => {
      const child = spawn(file, [], { cwd: path.dirname(file), detached: true, stdio: "ignore" });
      child.once("error", (error) => {
        log("RUN", error.message);
        resolve({ error: "Não foi possível executar." });
      });
      child.once("spawn", () => { child.unref(); resolve({}); });
    });
  }

  const failure = await shell.openPath(file);
  return failure ? { error: failure } : {};
});
require("./src/apps-main.js");
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 360,
    minHeight: 560,
    backgroundColor: "#07518a",
    title: "PhUI",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "src", "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, "src", "index.html"));
  mainWindow.webContents.on("render-process-gone", (_event, details) => {
    log("RENDERER_GONE", JSON.stringify(details));
  });
  mainWindow.webContents.on("console-message", (_event, level, message) => {
    if (level >= 2) log("CONSOLE", message);
  });
  mainWindow.on("unresponsive", () => log("WARNING", "Window became unresponsive"));
  mainWindow.on("responsive", () => log("INFO", "Window responsive again"));
  log("INFO", "PhUI window created");
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
