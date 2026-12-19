const { app, BrowserWindow, session, ipcMain, screen, shell, dialog, Tray, Menu, nativeImage, nativeTheme } = require("electron");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");
app.commandLine.appendSwitch("audio-buffer-size", "128");
app.commandLine.appendSwitch("disable-renderer-backgrounding");
app.commandLine.appendSwitch("disable-background-timer-throttling");
app.commandLine.appendSwitch(
  "disable-features",
  "AudioServiceOutOfProcess,WebRtcAllowInputVolumeAdjustment,IntensiveWakeUpThrottling",
);

const ALLOWED = new Set([
  "media",
  "mediaKeySystem",
  "fullscreen",
  "pointerLock",
  "window-management",
]);

let mainWindow = null;
let projectorWindow = null;
let tray = null;
let savedBounds = null;
let mode = "window";
let trayDock = false;
let quitting = false;

function dockFile() {
  return path.join(app.getPath("userData"), "tray-dock.json");
}

function readDock() {
  try {
    const raw = JSON.parse(fs.readFileSync(dockFile(), "utf8"));
    return {
      asked: raw.asked === true,
      enabled: raw.enabled === true,
      displayId: typeof raw.displayId === "number" ? raw.displayId : null,
    };
  } catch {
    return { asked: false, enabled: false, displayId: null };
  }
}

function writeDock(patch) {
  const prev = readDock();
  const next = {
    asked: Object.prototype.hasOwnProperty.call(patch, "asked") ? patch.asked === true : prev.asked,
    enabled: Object.prototype.hasOwnProperty.call(patch, "enabled") ? patch.enabled === true : prev.enabled,
    displayId: Object.prototype.hasOwnProperty.call(patch, "displayId") ? patch.displayId : prev.displayId,
  };
  fs.mkdirSync(path.dirname(dockFile()), { recursive: true });
  fs.writeFileSync(dockFile(), JSON.stringify(next));
}

function applyLogin(enabled) {
  try {
    app.setLoginItemSettings({
      openAtLogin: enabled,
      args: enabled ? ["--tray"] : [],
    });
  } catch {
    /* this Windows session cannot change startup items */
  }
}

function trayImage() {
  const tone = nativeTheme.shouldUseDarkColors ? "light" : "dark";
  const image = nativeImage.createEmpty();
  for (const [scale, size] of [[1, 16], [2, 32]]) {
    image.addRepresentation({
      scaleFactor: scale,
      buffer: fs.readFileSync(path.join(__dirname, `tray-${tone}-${size}.png`)),
    });
  }
  return image;
}

function hiddenInTray(win) {
  return Boolean(win) && !win.isDestroyed() && !win.isVisible() && !win.isMinimized();
}

function publishAudible() {
  const win = mainWindow;
  if (!win || win.isDestroyed()) return;
  win.webContents.send("app-audible", !hiddenInTray(win));
}

function showMain() {
  const win = mainWindow;
  if (!win || win.isDestroyed()) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
  publishAudible();
}

let vitaPresent = false;
let vitaMisses = 0;
let vitaProbe = null;

function readUsbText(file) {
  try {
    return fs.readFileSync(file, "utf8").trim().toLowerCase();
  } catch {
    return "";
  }
}

function vitaPresentLinux() {
  let names = [];
  try {
    names = fs.readdirSync("/sys/bus/usb/devices");
  } catch {
    return false;
  }
  for (const name of names) {
    const dir = path.join("/sys/bus/usb/devices", name);
    const vid = readUsbText(path.join(dir, "idVendor"));
    const pid = readUsbText(path.join(dir, "idProduct"));
    if (vid === "054c" && pid === "1338") return true;
    const product = readUsbText(path.join(dir, "product"));
    if (product.includes("psvita") || product === "ps vita") return true;
  }
  return false;
}

function probeVitaWindows() {
  if (vitaProbe) return;
  const command = [
    "$ErrorActionPreference='SilentlyContinue'",
    "$hit = Get-PnpDevice -PresentOnly -InstanceId 'USB\\VID_054C&PID_1338*'",
    "if (-not $hit) { $hit = Get-PnpDevice -PresentOnly -Class Camera | Where-Object { $_.FriendlyName -match 'PSVita|PS Vita' } }",
    "if ($hit) { '1' } else { '0' }",
  ].join("; ");
  const child = spawn(
    "powershell.exe",
    ["-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden", "-Command", command],
    { windowsHide: true },
  );
  vitaProbe = child;
  let out = "";
  child.stdout.on("data", (chunk) => {
    out += chunk;
  });
  const finish = (code) => {
    if (vitaProbe === child) vitaProbe = null;
    if (code !== 0 && !out.includes("0") && !out.includes("1")) return;
    noteVita(out.includes("1"));
  };
  child.on("error", () => finish(1));
  child.on("close", finish);
}

function noteVita(present) {
  if (present) {
    vitaMisses = 0;
    const arrived = !vitaPresent;
    vitaPresent = true;
    if (arrived) onVitaArrived();
    return;
  }
  vitaMisses += 1;
  if (vitaMisses >= 2) vitaPresent = false;
}

function onVitaArrived() {
  const win = mainWindow;
  if (!win || win.isDestroyed() || !hiddenInTray(win)) return;
  showMain();
  win.webContents.send("vita-arrive");
}

function watchVita() {
  const tick = () => {
    if (process.platform === "linux") noteVita(vitaPresentLinux());
    else if (process.platform === "win32") probeVitaWindows();
  };
  tick();
  setInterval(tick, 2000);
}

function buildTray() {
  if (tray) return;
  tray = new Tray(trayImage());
  tray.setToolTip("Vita Dock");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "Open Vita Dock", click: () => showMain() },
      {
        label: "Quit Application",
        click: () => {
          quitting = true;
          app.quit();
        },
      },
    ]),
  );
  tray.on("click", () => showMain());
}

function ensureTray() {
  if (!trayDock) return;
  buildTray();
}

function hideToTray() {
  buildTray();
  const win = mainWindow;
  if (!win || win.isDestroyed()) return;
  win.hide();
  publishAudible();
}

function dropTray() {
  if (!tray) return;
  tray.destroy();
  tray = null;
}

function setTrayDock(enabled) {
  trayDock = Boolean(enabled);
  writeDock({ asked: true, enabled: trayDock });
  applyLogin(trayDock);
  if (trayDock) ensureTray();
  else dropTray();
  return readDock();
}

function startInTray() {
  if (!trayDock) return false;
  if (process.argv.includes("--tray")) return true;
  try {
    return app.getLoginItemSettings().wasOpenedAtLogin === true;
  } catch {
    return false;
  }
}

function profile(display) {
  const area = display.workArea;
  const scale = display.scaleFactor || 1;
  const handheld = scale >= 1.25 && display.bounds.height <= 1200 && area.height <= 900;
  const large = !handheld && area.width >= 2000;
  let width = Math.round(area.width * 0.78);
  let height = Math.round(area.height * 0.78);
  if (handheld) {
    width = area.width;
    height = area.height;
  } else if (area.height <= 800) {
    width = Math.round(area.width * 0.94);
    height = Math.round(area.height * 0.92);
  } else if (large) {
    width = Math.min(1600, Math.round(area.width * 0.62));
    height = Math.min(960, Math.round(area.height * 0.7));
  }
  width = Math.min(area.width, Math.max(Math.min(390, area.width), width));
  height = Math.min(area.height, Math.max(Math.min(480, area.height), height));
  const kind = handheld ? "handheld" : large ? "large" : "desktop";
  return {
    kind,
    bounds: {
      x: area.x + Math.round((area.width - width) / 2),
      y: area.y + Math.round((area.height - height) / 2),
      width,
      height,
    },
  };
}

function zoomFor(display) {
  const scale = display.scaleFactor || 1;
  if (scale <= 1.05 && display.bounds.width >= 2560) return 1.25;
  if (scale <= 1.05 && display.bounds.width >= 1920) return 1.1;
  return 1;
}

function clampToWorkArea(box, display) {
  const area = display.workArea;
  const width = Math.min(box.width, area.width);
  const height = Math.min(box.height, area.height);
  return {
    x: Math.min(Math.max(box.x, area.x), area.x + area.width - width),
    y: Math.min(Math.max(box.y, area.y), area.y + area.height - height),
    width,
    height,
  };
}
function place(win, rect) {
  const box = {
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  };
  if (win.isMaximized()) win.unmaximize();
  win.setFullScreen(false);
  win.setBounds(box);
  win.setContentBounds(box);
}

function bootDisplay() {
  const id = readDock().displayId;
  if (typeof id !== "number") return screen.getPrimaryDisplay();
  return screen.getAllDisplays().find((display) => display.id === id) || screen.getPrimaryDisplay();
}

function fitWindow(display) {
  if (!mainWindow || mainWindow.isDestroyed() || !display) return;
  const fitted = profile(display);
  mainWindow.setMinimumSize(Math.min(390, display.workArea.width), Math.min(480, display.workArea.height));
  place(mainWindow, fitted.bounds);
  mainWindow.webContents.setZoomFactor(zoomFor(display));
}

function displayList() {
  const primary = screen.getPrimaryDisplay().id;
  return screen.getAllDisplays().map((display, index) => ({
    id: display.id,
    label: display.label || "Display " + (index + 1),
    width: display.bounds.width,
    height: display.bounds.height,
    primary: display.id === primary,
  }));
}

function broadcastDisplays() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send("displays", displayList());
}

function createWindow() {
  const display = bootDisplay();
  const fitted = profile(display);
  const win = new BrowserWindow({
    ...fitted.bounds,
    show: !startInTray(),
    minWidth: Math.min(390, display.workArea.width),
    minHeight: Math.min(480, display.workArea.height),
    backgroundColor: "#07080c",
    autoHideMenuBar: true,
    frame: false,
    thickFrame: false,
    roundedCorners: false,
    fullscreenable: false,
    title: "Vita Dock",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  });
  mainWindow = win;
  win.removeMenu();
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("did-finish-load", () => {
    const zoom = zoomFor(screen.getDisplayMatching(win.getBounds()));
    win.webContents.setZoomFactor(zoom);
    win.webContents.setVisualZoomLevelLimits(1, Math.max(zoom, 1.25));
    broadcastDisplays();
    publishAudible();
  });
  screen.on("display-metrics-changed", () => {
    if (!mainWindow || mode !== "window") return;
    const current = screen.getDisplayMatching(mainWindow.getBounds());
    place(mainWindow, profile(current).bounds);
    mainWindow.webContents.setZoomFactor(zoomFor(current));
  });
  win.loadFile(path.join(__dirname, "index.html"));
  win.on("close", (event) => {
    if (quitting) return;
    event.preventDefault();
    hideToTray();
  });
}

function closeProjector() {
  const win = projectorWindow;
  projectorWindow = null;
  if (win && !win.isDestroyed()) win.destroy();
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("projector-state", false);
}

function openProjector(display) {
  closeProjector();
  const bounds = display.bounds;
  const win = new BrowserWindow({
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
    frame: false,
    fullscreen: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    backgroundColor: "#000000",
    title: "Vita Dock Projector",
    webPreferences: {
      preload: path.join(__dirname, "projector-preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  });
  projectorWindow = win;
  win.setAlwaysOnTop(true, "screen-saver");
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.setBounds(bounds);
  win.loadFile(path.join(__dirname, "projector.html"));
  win.once("ready-to-show", () => {
    if (win.isDestroyed()) return;
    win.setBounds(display.bounds);
    win.show();
    win.moveTop();
    win.focus();
  });
  win.on("closed", () => {
    if (projectorWindow === win) projectorWindow = null;
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("projector-state", false);
  });
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("projector-state", true);
}

function projectorMenu() {
  const displays = screen.getAllDisplays();
  const primary = screen.getPrimaryDisplay().id;
  const menu = Menu.buildFromTemplate([
    {
      label: "Fullscreen Projector",
      submenu: displays.map((display, index) => ({
        label: `${display.label || "Display " + (index + 1)} (${display.bounds.width}×${display.bounds.height})${display.id === primary ? " — Primary" : ""}`,
        click: () => openProjector(display),
      })),
    },
    { type: "separator" },
    { label: "Close Projector", enabled: Boolean(projectorWindow), click: () => closeProjector() },
  ]);
  if (mainWindow) menu.popup({ window: mainWindow });
}

function publish(next) {
  mode = next;
  if (mainWindow) mainWindow.webContents.send("display-mode", next);
}

function enter(next) {
  const win = mainWindow;
  if (!win) return;
  if (mode === "window") savedBounds = win.getBounds();
  if (win.isMinimized()) win.restore();
  win.setIgnoreMouseEvents(false);
  win.setFocusable(true);
  win.setMenuBarVisibility(false);
  if (next === "exclusive") {
    const display = screen.getDisplayMatching(savedBounds || win.getBounds());
    win.setAlwaysOnTop(true);
    place(win, display.bounds);
    win.moveTop();
    win.focus();
    publish("exclusive");
    return;
  }
  const display = screen.getDisplayMatching(savedBounds || win.getBounds());
  win.setAlwaysOnTop(false);
  place(win, display.bounds);
  win.focus();
  publish("borderless");
}

function leaveTo(next) {
  const win = mainWindow;
  if (!win) return;
  const apply = () => {
    win.setIgnoreMouseEvents(false);
    win.setAlwaysOnTop(false);
    if (next === "window") {
      if (savedBounds) {
        const display = screen.getDisplayMatching(savedBounds);
        place(win, clampToWorkArea(savedBounds, display));
      }
      savedBounds = null;
      publish("window");
      return;
    }
    enter(next);
  };
  if (win.isFullScreen()) {
    win.once("leave-full-screen", apply);
    win.setFullScreen(false);
    return;
  }
  apply();
}

function setMode(next) {
  if (!mainWindow) return "window";
  if (next !== "window" && next !== "borderless" && next !== "exclusive") return mode;
  if (next === mode) return mode;
  if (mode === "exclusive" || next === "window") leaveTo(next);
  else enter(next);
  return next;
}

function defaultRecordDir() {
  return path.join(app.getPath("videos"), "Vita Dock");
}

function defaultShotDir() {
  return path.join(app.getPath("pictures"), "Vita Dock");
}

function resolveMedia(kind, requested, create) {
  const fallback = kind === "screenshots" ? defaultShotDir() : defaultRecordDir();
  const target =
    typeof requested === "string" && requested.trim() ? path.resolve(requested) : fallback;
  if (create) {
    fs.mkdirSync(target, { recursive: true });
    return target;
  }
  try {
    return fs.existsSync(target) && fs.statSync(target).isDirectory() ? target : "";
  } catch {
    return "";
  }
}

ipcMain.handle("ensure-folders", (_event, recordDir, shotDir) => {
  const chosen = [
    ["recordings", recordDir, defaultRecordDir],
    ["screenshots", shotDir, defaultShotDir],
  ];
  for (const [, dir, fallback] of chosen) {
    const custom = typeof dir === "string" && dir.trim() ? path.resolve(dir) : "";
    const target = custom || fallback();
    try {
      fs.mkdirSync(target, { recursive: true });
    } catch {
      /* the folder could not be created */
    }
  }
});

ipcMain.handle("pick-folder", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Choose a folder",
    properties: ["openDirectory", "createDirectory"],
  });
  if (result.canceled || !result.filePaths[0]) return "";
  return result.filePaths[0];
});

ipcMain.handle("open-folder", (_event, kind, requested) => {
  const dir = resolveMedia(kind, requested, true);
  if (!dir) return "";
  return shell.openPath(dir);
});

ipcMain.handle("save-shot", (_event, payload) => {
  if (!payload || typeof payload.name !== "string" || !payload.data) return "";
  const safe = path.basename(payload.name).replace(/[^a-zA-Z0-9._-]/g, "");
  if (!safe) return "";
  const file = path.join(resolveMedia("screenshots", payload.dir, true), safe);
  fs.writeFileSync(file, Buffer.from(payload.data));
  return file;
});

function versionParts(value) {
  const match = String(value).match(/(\d+)\.(\d+)\.(\d+)/);
  return match ? match.slice(1, 4).map(Number) : null;
}

function fetchLatestRelease() {
  return new Promise((resolve) => {
    const req = https.get(
      "https://api.github.com/repos/BulbaTrainerYT/vita-dock-app/releases/latest",
      { headers: { "User-Agent": "VitaDock", Accept: "application/vnd.github+json" } },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          try {
            const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
            resolve(typeof body.tag_name === "string" ? body.tag_name : "");
          } catch {
            resolve("");
          }
        });
      },
    );
    req.setTimeout(8000, () => req.destroy());
    req.on("error", () => resolve(""));
  });
}

ipcMain.handle("check-update", async () => {
  const latest = await fetchLatestRelease();
  const local = versionParts("3.0.0");
  const remote = versionParts(latest);
  if (!local || !remote) return "unknown";
  for (let i = 0; i < 3; i += 1) {
    if (local[i] > remote[i]) return "current";
    if (local[i] < remote[i]) return "newer";
  }
  return "current";
});

ipcMain.on("projector-menu", () => projectorMenu());
ipcMain.on("projector-close", () => closeProjector());
ipcMain.on("projector-frame", (event, data) => {
  if (!mainWindow || event.sender !== mainWindow.webContents) return;
  if (!projectorWindow || projectorWindow.isDestroyed()) return;
  projectorWindow.webContents.send("projector-frame", data);
});
ipcMain.handle("list-displays", () => displayList());
ipcMain.handle("open-projector", (_event, id) => {
  const display = screen.getAllDisplays().find((item) => item.id === id);
  if (!display) return false;
  openProjector(display);
  return true;
});
ipcMain.handle("close-projector", () => {
  closeProjector();
  return true;
});
ipcMain.handle("set-boot-display", (_event, id) => {
  const displayId = typeof id === "number" && Number.isFinite(id) ? id : null;
  writeDock({ displayId });
  if (mode === "window") fitWindow(bootDisplay());
  return readDock().displayId;
});
ipcMain.handle("set-display-mode", (_event, next) => setMode(next));
ipcMain.handle("window-minimize", () => {
  const win = mainWindow;
  if (!win || win.isDestroyed()) return;
  win.minimize();
});
ipcMain.handle("app-audible", () => {
  const win = mainWindow;
  if (!win || win.isDestroyed()) return true;
  return !hiddenInTray(win);
});
ipcMain.handle("window-close", () => {
  mainWindow?.close();
});
ipcMain.handle("tray-dock-status", () => readDock());
ipcMain.handle("tray-dock-set", (_event, enabled) => setTrayDock(enabled === true));
ipcMain.handle("app-quit", () => {
  quitting = true;
  app.quit();
});
ipcMain.handle("window-reveal", () => {
  showMain();
  return true;
});
ipcMain.handle("open-external", (_event, url) => {
  if (typeof url !== "string") return false;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  const release =
    parsed.hostname === "github.com" && parsed.pathname.startsWith("/BulbaTrainerYT/vita-dock-app");
  if (parsed.protocol === "https:" && (parsed.hostname === "www.youtube.com" || release)) {
    return shell.openExternal(url);
  }
  return false;
});
ipcMain.handle("save-clip", (_event, payload) => {
  if (!payload || typeof payload.name !== "string" || !payload.data) return "";
  const safe = path.basename(payload.name).replace(/[^a-zA-Z0-9._-]/g, "");
  if (!safe) return "";
  const dir = resolveMedia("recordings", payload.dir, true);
  const file = path.join(dir, safe);
  fs.writeFileSync(file, Buffer.from(payload.data));
  return file;
});

const singleInstance = app.requestSingleInstanceLock();
if (!singleInstance) {
  quitting = true;
  app.quit();
} else {
  app.on("second-instance", () => showMain());
  app.whenReady().then(() => {
    const saved = readDock();
    trayDock = saved.enabled;
    applyLogin(trayDock);
    const ses = session.defaultSession;
    ses.setPermissionCheckHandler((_wc, permission) => ALLOWED.has(permission));
    ses.setPermissionRequestHandler((_wc, permission, callback) => {
      callback(ALLOWED.has(permission));
    });
    createWindow();
    watchVita();
    if (trayDock) ensureTray();
    nativeTheme.on("updated", () => {
      if (tray) tray.setImage(trayImage());
    });
    screen.on("display-added", broadcastDisplays);
    screen.on("display-removed", broadcastDisplays);
  });
}

app.on("before-quit", () => {
  quitting = true;
  closeProjector();
});

app.on("window-all-closed", () => {
  if (quitting || !trayDock) app.quit();
});
