const { app, BrowserWindow } = require("electron");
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
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, "src", "index.html"));
  mainWindow.webContents.on("render-process-gone", (_event, details) => {
    log("RENDERER_GONE", JSON.stringify(details));
  });
  mainWindow.webContents.on("console-message", (_event, details) => {
    if (details.level >= 2) log("CONSOLE", details.message);
  });
  mainWindow.on("unresponsive", () => log("WARNING", "Window became unresponsive"));
  mainWindow.on("responsive", () => log("INFO", "Window responsive again"));
  log("INFO", "PhUI window created");
}

app.whenReady().then(createWindow);
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
app.on("render-process-crashed", (_event, webContents, details) => {
  log("CRASH", JSON.stringify(details));
});
