//Libs
import { app } from "electron"
import { randomUUID } from "crypto"
import * as path from "path"
import * as fs from "fs"
import * as os from "os"

//Types
export type Settings = {
  deviceId: string
  deviceName: string
  port: number
  startAtLogin: boolean
  enableHistory: boolean
}

export type PairedDevice = {
  deviceId: string
  deviceName: string
  ip: string
  port: number
  lastSeen: number
}

export type HistoryItem = {
  id: string
  origin: string
  originName: string
  type: string
  content: string
  timestamp: number
}

//Funcs
function getSettingsPath() {
  return path.join(app.getPath("userData"), "settings.json")
}

function getDevicesPath() {
  return path.join(app.getPath("userData"), "devices.json")
}

function getHistoryPath() {
  return path.join(app.getPath("userData"), "history.json")
}

function ensureDirectoryExists(filePath: string) {
  const dir = path.dirname(filePath)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

export function readSettings(): Settings {
  const filePath = getSettingsPath()
  ensureDirectoryExists(filePath)
  
  if (!fs.existsSync(filePath)) {
    const defaultSettings: Settings = {
      deviceId: randomUUID(),
      deviceName: os.hostname() || "Mai LocalPaste Device",
      port: 48999,
      startAtLogin: false,
      enableHistory: true
    }
    fs.writeFileSync(filePath, JSON.stringify(defaultSettings, null, 2), "utf-8")
    return defaultSettings
  }

  try {
    const data = fs.readFileSync(filePath, "utf-8")
    const parsed = JSON.parse(data)
    
    // Ensure all keys exist
    const defaultSettings = {
      deviceId: randomUUID(),
      deviceName: os.hostname() || "Mai LocalPaste Device",
      port: 48999,
      startAtLogin: false,
      enableHistory: true
    }

    return { ...defaultSettings, ...parsed }
  } catch (error) {
    const defaultSettings: Settings = {
      deviceId: randomUUID(),
      deviceName: os.hostname() || "Mai LocalPaste Device",
      port: 48999,
      startAtLogin: false,
      enableHistory: true
    }
    return defaultSettings
  }
}

export function writeSettings(settings: Settings) {
  const filePath = getSettingsPath()
  ensureDirectoryExists(filePath)
  fs.writeFileSync(filePath, JSON.stringify(settings, null, 2), "utf-8")
}

export function readDevices(): PairedDevice[] {
  const filePath = getDevicesPath()
  ensureDirectoryExists(filePath)

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "[]", "utf-8")
    return []
  }

  try {
    const data = fs.readFileSync(filePath, "utf-8")
    return JSON.parse(data)
  } catch (error) {
    return []
  }
}

export function writeDevices(devices: PairedDevice[]) {
  const filePath = getDevicesPath()
  ensureDirectoryExists(filePath)
  fs.writeFileSync(filePath, JSON.stringify(devices, null, 2), "utf-8")
}

export function readHistory(): HistoryItem[] {
  const filePath = getHistoryPath()
  ensureDirectoryExists(filePath)

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "[]", "utf-8")
    return []
  }

  try {
    const data = fs.readFileSync(filePath, "utf-8")
    return JSON.parse(data)
  } catch (error) {
    return []
  }
}

export function writeHistory(history: HistoryItem[]) {
  const filePath = getHistoryPath()
  ensureDirectoryExists(filePath)
  fs.writeFileSync(filePath, JSON.stringify(history, null, 2), "utf-8")
}

export function addHistoryItem(item: HistoryItem) {
  const history = readHistory()
  
  // Prevent duplicate item by ID or identical content to avoid loops/noise
  const exists = history.some((h) => h.id === item.id || (h.content === item.content && Date.now() - h.timestamp < 3000))
  if (exists) {
    return
  }

  history.unshift(item)
  
  // Keep only the last 20 items
  if (history.length > 20) {
    history.splice(20)
  }
  
  writeHistory(history)
}

export function deleteHistoryItem(id: string) {
  const history = readHistory()
  const filtered = history.filter((h) => h.id !== id)
  writeHistory(filtered)
}

export function clearHistory() {
  writeHistory([])
}
