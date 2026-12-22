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
