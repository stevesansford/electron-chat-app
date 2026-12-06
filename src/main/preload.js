// Preload script for secure context isolation
const { contextBridge, ipcRenderer } = require("electron");

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without requiring the main process
contextBridge.exposeInMainWorld("electronAPI", {
  callAPI: (data) => ipcRenderer.invoke("call-api", data),
});
