/// <reference types="vite/client" />

export type DiscoveredDevice = {
  deviceId: string
  deviceName: string
  ip: string
  port: number
  isPaired: boolean
  isOnline: boolean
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

export type Settings = {
  deviceId: string
  deviceName: string
  port: number
  startAtLogin: boolean
  enableHistory: boolean
}

export type PairingRequest = {
  deviceId: string
  deviceName: string
  ip: string
  port: number
  isOutgoing?: boolean
}

export type ElectronAPI = {
  isMac: boolean
  getSettings: () => Promise<Settings>
  updateSettings: (settings: Settings) => Promise<Settings>
  getDevices: () => Promise<PairedDevice[]>
  removeDevice: (deviceId: string) => Promise<PairedDevice[]>
  getHistory: () => Promise<HistoryItem[]>
  clearHistory: () => Promise<void>
  deleteHistoryItem: (id: string) => Promise<void>
  copyText: (text: string) => Promise<void>
  generatePin: () => Promise<string>
  startPairing: (ip: string, port: number, pin: string) => Promise<void>
  acceptPairing: (deviceId: string) => Promise<void>
  rejectPairing: (deviceId: string) => Promise<void>
  onDevicesDiscovered: (callback: (devices: DiscoveredDevice[]) => void) => () => void
  onHistoryUpdated: (callback: (history: HistoryItem[]) => void) => () => void
  onPairingRequest: (callback: (request: PairingRequest) => void) => () => void
  onPairingSuccess: (callback: (device: any) => void) => () => void
  onPairingFailed: (callback: (reason: string) => void) => () => void
}

declare global {
  interface Window {
    api: ElectronAPI
  }
}
