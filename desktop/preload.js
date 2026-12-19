const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("vitaDock", {
  platform: process.platform,
  setDisplayMode: (mode) => ipcRenderer.invoke("set-display-mode", mode),
  openExternal: (url) => ipcRenderer.invoke("open-external", url),
  minimize: () => ipcRenderer.invoke("window-minimize"),
  close: () => ipcRenderer.invoke("window-close"),
  saveClip: (name, data, dir) => ipcRenderer.invoke("save-clip", { name, data, dir }),
  saveShot: (name, data, dir) => ipcRenderer.invoke("save-shot", { name, data, dir }),
  openFolder: (kind, dir) => ipcRenderer.invoke("open-folder", kind, dir),
  ensureFolders: (recordDir, shotDir) => ipcRenderer.invoke("ensure-folders", recordDir, shotDir),
  pickFolder: () => ipcRenderer.invoke("pick-folder"),
  checkUpdate: () => ipcRenderer.invoke("check-update"),
  trayStatus: () => ipcRenderer.invoke("tray-dock-status"),
  setTrayDock: (enabled) => ipcRenderer.invoke("tray-dock-set", enabled),
  quit: () => ipcRenderer.invoke("app-quit"),
  reveal: () => ipcRenderer.invoke("window-reveal"),
  projectorMenu: () => ipcRenderer.send("projector-menu"),
  sendProjectorFrame: (data) => ipcRenderer.send("projector-frame", data),
  listDisplays: () => ipcRenderer.invoke("list-displays"),
  openProjector: (id) => ipcRenderer.invoke("open-projector", id),
  closeProjector: () => ipcRenderer.invoke("close-projector"),
  setBootDisplay: (id) => ipcRenderer.invoke("set-boot-display", id),
  onDisplays: (callback) => {
    const listener = (_event, list) => callback(list);
    ipcRenderer.on("displays", listener);
    return () => ipcRenderer.removeListener("displays", listener);
  },
  onProjector: (callback) => {
    const listener = (_event, active) => callback(active === true);
    ipcRenderer.on("projector-state", listener);
    return () => ipcRenderer.removeListener("projector-state", listener);
  },
  onDisplayMode: (callback) => {
    const listener = (_event, mode) => callback(mode);
    ipcRenderer.on("display-mode", listener);
    return () => ipcRenderer.removeListener("display-mode", listener);
  },
  onVitaArrive: (callback) => {
    const listener = () => callback();
    ipcRenderer.on("vita-arrive", listener);
    return () => ipcRenderer.removeListener("vita-arrive", listener);
  },
  audible: () => ipcRenderer.invoke("app-audible"),
  onAudible: (callback) => {
    const listener = (_event, on) => callback(on === true);
    ipcRenderer.on("app-audible", listener);
    return () => ipcRenderer.removeListener("app-audible", listener);
  },
});
