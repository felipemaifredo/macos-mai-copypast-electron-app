//Libs
import { readDevices, writeDevices, PairedDevice } from "../storage/store"
import { triggerDiscoveryUpdate } from "../discovery/bonjour"

//Types
type PendingRequest = {
  deviceId: string
  deviceName: string
  ip: string
  port: number
  resolve: (accepted: boolean) => void
}

type PendingOutgoing = {
  deviceId: string
  deviceName: string
  ip: string
  port: number
  resolve: (confirmed: boolean) => void
}

//Vars
let currentPin = ""
const pendingIncomingMap = new Map<string, PendingRequest>()
const pendingOutgoingMap = new Map<string, PendingOutgoing>()
let onPairingRequestCallback: ((request: any) => void) | null = null

//Funcs
export function setPairingRequestCallback(callback: (request: any) => void) {
  onPairingRequestCallback = callback
}

export function generatePin(): string {
  const pin = Math.floor(100000 + Math.random() * 900000).toString()
  currentPin = pin
  return pin
}

export function getCurrentPin(): string {
  return currentPin
}

export function handleIncomingPairing(
  deviceId: string,
  deviceName: string,
  ip: string,
  port: number,
  pin: string,
  resolve: (accepted: boolean) => void
): boolean {
  // Check if PIN is correct
  if (!currentPin || pin !== currentPin) {
    return false
  }

  // Save pending request
  pendingIncomingMap.set(deviceId, {
    deviceId,
    deviceName,
    ip,
    port,
    resolve
  })

  // Notify Renderer
  if (onPairingRequestCallback) {
    onPairingRequestCallback({
      deviceId,
      deviceName,
      ip,
      port
    })
  }

  return true
}

export function acceptIncoming(deviceId: string, localDevice: { deviceId: string, deviceName: string }) {
  const req = pendingIncomingMap.get(deviceId)
  if (!req) {
    return false
  }

  // Add to trusted devices
  const pairedDevices = readDevices()
  const exists = pairedDevices.some((d) => d.deviceId === deviceId)
  if (!exists) {
    pairedDevices.push({
      deviceId: req.deviceId,
      deviceName: req.deviceName,
      ip: req.ip,
      port: req.port,
      lastSeen: Date.now()
    })
    writeDevices(pairedDevices)
    triggerDiscoveryUpdate()
  }

  req.resolve(true)
  pendingIncomingMap.delete(deviceId)
  return true
}

export function rejectIncoming(deviceId: string) {
  const req = pendingIncomingMap.get(deviceId)
  if (!req) {
    return false
  }

  req.resolve(false)
  pendingIncomingMap.delete(deviceId)
  return true
}

export function registerOutgoingConfirmation(
  deviceId: string,
  deviceName: string,
  ip: string,
  port: number,
  resolve: (confirmed: boolean) => void
) {
  pendingOutgoingMap.set(deviceId, {
    deviceId,
    deviceName,
    ip,
    port,
    resolve
  })

  if (onPairingRequestCallback) {
    onPairingRequestCallback({
      deviceId,
      deviceName,
      ip,
      port,
      isOutgoing: true
    })
  }
}

export function confirmOutgoing(deviceId: string, confirmed: boolean) {
  const outgoing = pendingOutgoingMap.get(deviceId)
  if (!outgoing) {
    return false
  }

  if (confirmed) {
    // Add to trusted devices
    const pairedDevices = readDevices()
    const exists = pairedDevices.some((d) => d.deviceId === deviceId)
    if (!exists) {
      pairedDevices.push({
        deviceId: outgoing.deviceId,
        deviceName: outgoing.deviceName,
        ip: outgoing.ip,
        port: outgoing.port,
        lastSeen: Date.now()
      })
      writeDevices(pairedDevices)
      triggerDiscoveryUpdate()
    }
  }

  outgoing.resolve(confirmed)
  pendingOutgoingMap.delete(deviceId)
  return true
}

export function removePairedDevice(deviceId: string) {
  const pairedDevices = readDevices()
  const filtered = pairedDevices.filter((d) => d.deviceId !== deviceId)
  writeDevices(filtered)
  triggerDiscoveryUpdate()
}
