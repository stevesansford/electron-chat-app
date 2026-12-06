const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const http = require("http");
// Import SettingsManager for centralized configuration
const { SettingsManager } = require("../../src/settings-manager.js");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
    icon: path.join(__dirname, "../../resources/icon.png"),
  });

  // Load from Vite dev server for development
  mainWindow.loadURL("http://localhost:5173");

  // Open DevTools in development
  if (process.env.NODE_ENV === "development") {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// IPC handler for LM Studio API calls
ipcMain.handle("call-api", async (event, data) => {
  // Initialize settings if not already done
  SettingsManager.getSettings();

  const apiUrl = data.apiUrl || SettingsManager.getSettings().apiUrl;
  const messages = data.messages;

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: data.modelName || SettingsManager.getSettings().modelName,
        messages: messages,
        temperature:
          data.temperature !== undefined
            ? data.temperature
            : SettingsManager.getSettings().temperature,
        max_tokens:
          data.maxTokens !== undefined
            ? data.maxTokens
            : SettingsManager.getSettings().maxTokens,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result.choices[0].message;
  } catch (error) {
    console.error("API call error:", error);
    return `Error connecting to LM Studio: ${error.message}`;
  }
});
