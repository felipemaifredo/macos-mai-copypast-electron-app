//Libs
import { app, BrowserWindow, ipcMain } from "electron"
import * as path from "path"
import { randomUUID } from "crypto"

//Imports
import {
  readSettings,
  writeSettings,
  readDevices,
  readHistory,
  clearHistory,
  deleteHistoryItem,
  addHistoryItem,
  Settings
} from "./storage/store"
import { startClipboardMonitor, stopClipboardMonitor, writeToClipboard } from "./clipboard/monitor"
import { startDiscovery, stopDiscovery, triggerDiscoveryUpdate } from "./discovery/bonjour"
import {
  generatePin,
  setPairingRequestCallback,
  acceptIncoming,
  rejectIncoming,
  removePairedDevice,
  confirmOutgoing
} from "./pairing/manager"
import { startWebSocketServer, stopWebSocketServer, broadcastToPairedDevices } from "./websocket/server"
import {
  connectToPairedDevice,
  startPairingWithDevice,
  broadcastClipboardFromClient,
  setClientClipboardCallback,
  disconnectClient,
  disconnectAllClients
} from "./websocket/client"

//Vars
let mainWindow: BrowserWindow | null = null
const processedMessageIds = new Set<string>()

//Funcs
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    minWidth: 700,
    minHeight: 500,
    title: "Mai LocalPaste",
    titleBarStyle: process.platform === "darwin" ? "hiddenInset" : "default",
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "../preload/preload.js"),
      sandbox: false,
      contextIsolation: true
    }
  })

  // Load correct entry URL/file
  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"))
  }

  mainWindow.once("ready-to-show", () => {
    mainWindow?.show()
  })

  mainWindow.on("closed", () => {
    mainWindow = null
  })
}

function handleIncomingClipboard(msg: any) {
  const settings = readSettings()

  // Prevention of loops
  if (msg.origin === settings.deviceId) {
    return
  }

  if (processedMessageIds.has(msg.id)) {
    return
  }

  processedMessageIds.add(msg.id)
  
  // Keep size reasonable
  if (processedMessageIds.size > 100) {
    const firstKey = processedMessageIds.values().next().value
    if (firstKey) {
      processedMessageIds.delete(firstKey)
    }
  }

  // Update local clipboard
  writeToClipboard(msg.content)

  // Add to local history (if enabled)
  if (settings.enableHistory) {
    addHistoryItem({
      id: msg.id,
      origin: msg.origin,
      originName: msg.originName,
      type: "text",
      content: msg.content,
      timestamp: msg.timestamp
    })

    // Notify UI
    mainWindow?.webContents.send("on-history-updated", readHistory())
  }
}

function handleLocalClipboardChange(content: string) {
  const settings = readSettings()

  const msg = {
    id: randomUUID(),
    origin: settings.deviceId,
    originName: settings.deviceName,
    type: "text",
    content,
    timestamp: Date.now()
  }

  processedMessageIds.add(msg.id)

  if (settings.enableHistory) {
    addHistoryItem(msg)
    mainWindow?.webContents.send("on-history-updated", readHistory())
  }

  // Broadcast to other devices (as server and as client)
  broadcastToPairedDevices(msg)
  broadcastClipboardFromClient(msg)
}

function registerIpcHandlers() {
  ipcMain.handle("get-settings", () => {
    return readSettings()
  })

  ipcMain.handle("update-settings", (_, newSettings: Settings) => {
    const oldSettings = readSettings()
    writeSettings(newSettings)

    // Apply startup changes
    try {
      app.setLoginItemSettings({ openAtLogin: newSettings.startAtLogin })
    } catch (e) {
      // Safe fallback for Linux/development
    }

    // Restart servers if port/name changed
    if (oldSettings.port !== newSettings.port || oldSettings.deviceName !== newSettings.deviceName) {
      stopWebSocketServer()
      stopDiscovery()

      startWebSocketServer(
        newSettings.port,
        newSettings.deviceId,
        newSettings.deviceName,
        handleIncomingClipboard,
        (device) => {
          mainWindow?.webContents.send("on-pairing-success", device)
          triggerDiscoveryUpdate()
        },
        (reason) => {
          mainWindow?.webContents.send("on-pairing-failed", reason)
        }
      )

      startDiscovery(newSettings.port, newSettings.deviceId, newSettings.deviceName, (devices) => {
        mainWindow?.webContents.send("on-devices-discovered", devices)

        // Auto connect outgoing sockets for paired devices that are online
        for (const dev of devices) {
          if (dev.isPaired && dev.isOnline) {
            connectToPairedDevice(dev.deviceId, dev.ip, dev.port, newSettings.deviceId, newSettings.deviceName)
          }
        }
      })
    }

    return newSettings
  })

  ipcMain.handle("get-devices", () => {
    return readDevices()
  })

  ipcMain.handle("remove-device", (_, deviceId: string) => {
    removePairedDevice(deviceId)
    disconnectClient(deviceId)
    return readDevices()
  })

  ipcMain.handle("get-history", () => {
    return readHistory()
  })

  ipcMain.handle("clear-history", () => {
    clearHistory()
    mainWindow?.webContents.send("on-history-updated", [])
  })

  ipcMain.handle("delete-history-item", (_, id: string) => {
    deleteHistoryItem(id)
    mainWindow?.webContents.send("on-history-updated", readHistory())
  })

  ipcMain.handle("copy-text", (_, text: string) => {
    writeToClipboard(text)
  })

  ipcMain.handle("generate-pin", () => {
    return generatePin()
  })

  ipcMain.handle("start-pairing", (_, { ip, port, pin }) => {
    const settings = readSettings()
    startPairingWithDevice(
      ip,
      port,
      pin,
      settings.deviceId,
      settings.deviceName,
      settings.port,
      (device) => {
        mainWindow?.webContents.send("on-pairing-success", device)
        triggerDiscoveryUpdate()
      },
      (reason) => {
        mainWindow?.webContents.send("on-pairing-failed", reason)
      }
    )
  })

  ipcMain.handle("accept-pairing", (_, deviceId: string) => {
    const settings = readSettings()
    const accepted = acceptIncoming(deviceId, { deviceId: settings.deviceId, deviceName: settings.deviceName })
    
    if (!accepted) {
      confirmOutgoing(deviceId, true)
    }
    
    mainWindow?.webContents.send("on-devices-discovered", [])
    triggerDiscoveryUpdate()
  })

  ipcMain.handle("reject-pairing", (_, deviceId: string) => {
    const rejected = rejectIncoming(deviceId)
    if (!rejected) {
      confirmOutgoing(deviceId, false)
    }
  })
}

//Main
app.whenReady().then(() => {
  const settings = readSettings()

  // Apply autostart setting
  try {
    app.setLoginItemSettings({ openAtLogin: settings.startAtLogin })
  } catch (e) {
    // Fail-safe
  }

  // Set callbacks
  setPairingRequestCallback((req) => {
    mainWindow?.webContents.send("on-pairing-request", req)
  })
  
  setClientClipboardCallback(handleIncomingClipboard)

  // Start network services
  startWebSocketServer(
    settings.port,
    settings.deviceId,
    settings.deviceName,
    handleIncomingClipboard,
    (device) => {
      mainWindow?.webContents.send("on-pairing-success", device)
      triggerDiscoveryUpdate()
    },
    (reason) => {
      mainWindow?.webContents.send("on-pairing-failed", reason)
    }
  )

  startDiscovery(settings.port, settings.deviceId, settings.deviceName, (devices) => {
    mainWindow?.webContents.send("on-devices-discovered", devices)

    // Auto-connect to online paired devices
    for (const dev of devices) {
      if (dev.isPaired && dev.isOnline) {
        connectToPairedDevice(dev.deviceId, dev.ip, dev.port, settings.deviceId, settings.deviceName)
      }
    }
  })

  // Start local clipboard monitor
  startClipboardMonitor(handleLocalClipboardChange)

  registerIpcHandlers()
  createWindow()

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit()
  }
})

app.on("will-quit", () => {
  stopClipboardMonitor()
  stopDiscovery()
  stopWebSocketServer()
  disconnectAllClients()
})
