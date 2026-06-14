//Libs
import { contextBridge, ipcRenderer } from "electron"

contextBridge.exposeInMainWorld("api", {
  isMac: process.platform === "darwin",
  getSettings: () => ipcRenderer.invoke("get-settings"),
  updateSettings: (settings: any) => ipcRenderer.invoke("update-settings", settings),
  getDevices: () => ipcRenderer.invoke("get-devices"),
  removeDevice: (deviceId: string) => ipcRenderer.invoke("remove-device", deviceId),
  getHistory: () => ipcRenderer.invoke("get-history"),
  clearHistory: () => ipcRenderer.invoke("clear-history"),
  deleteHistoryItem: (id: string) => ipcRenderer.invoke("delete-history-item", id),
  copyText: (text: string) => ipcRenderer.invoke("copy-text", text),
  generatePin: () => ipcRenderer.invoke("generate-pin"),
  startPairing: (ip: string, port: number, pin: string) => ipcRenderer.invoke("start-pairing", { ip, port, pin }),
  acceptPairing: (deviceId: string) => ipcRenderer.invoke("accept-pairing", deviceId),
  rejectPairing: (deviceId: string) => ipcRenderer.invoke("reject-pairing", deviceId),

  onDevicesDiscovered: (callback: (devices: any[]) => void) => {
    const listener = (_event: any, devices: any[]) => callback(devices)
    ipcRenderer.on("on-devices-discovered", listener)
    return () => {
      ipcRenderer.off("on-devices-discovered", listener)
    }
  },
  onHistoryUpdated: (callback: (history: any[]) => void) => {
    const listener = (_event: any, history: any[]) => callback(history)
    ipcRenderer.on("on-history-updated", listener)
    return () => {
      ipcRenderer.off("on-history-updated", listener)
    }
  },
  onPairingRequest: (callback: (request: any) => void) => {
    const listener = (_event: any, request: any) => callback(request)
    ipcRenderer.on("on-pairing-request", listener)
    return () => {
      ipcRenderer.off("on-pairing-request", listener)
    }
  },
  onPairingSuccess: (callback: (device: any) => void) => {
    const listener = (_event: any, device: any) => callback(device)
    ipcRenderer.on("on-pairing-success", listener)
    return () => {
      ipcRenderer.off("on-pairing-success", listener)
    }
  },
  onPairingFailed: (callback: (reason: string) => void) => {
    const listener = (_event: any, reason: string) => callback(reason)
    ipcRenderer.on("on-pairing-failed", listener)
    return () => {
      ipcRenderer.off("on-pairing-failed", listener)
    }
  }
})
