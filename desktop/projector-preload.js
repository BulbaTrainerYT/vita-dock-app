const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("projector", {
  onFrame: (callback) => {
    const listener = (_event, data) => callback(data);
    ipcRenderer.on("projector-frame", listener);
  },
  close: () => ipcRenderer.send("projector-close"),
});
