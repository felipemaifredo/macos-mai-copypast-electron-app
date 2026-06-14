//Libs
import Bonjour from "bonjour-service"
import * as os from "os"

//Imports
import { readDevices } from "../storage/store"

//Types
export type DiscoveredDevice = {
  deviceId: string
  deviceName: string
  ip: string
  port: number
  isPaired: boolean
  isOnline: boolean
}

//Vars
let bonjourInstance: Bonjour | null = null
let publishedService: any = null
let serviceBrowser: any = null
const discoveredDevicesMap = new Map<string, DiscoveredDevice>()
let onUpdateCallback: ((devices: DiscoveredDevice[]) => void) | null = null

//Funcs
function getLocalIPv4(): string | undefined {
  const interfaces = os.networkInterfaces()
  
  // Prioritize active physical interfaces
  const names = Object.keys(interfaces).sort((a, b) => {
    const priorityA = /^(en|eth|wlan)\d+/i.test(a) ? 0 : 1
    const priorityB = /^(en|eth|wlan)\d+/i.test(b) ? 0 : 1
    return priorityA - priorityB
  })

  for (const name of names) {
    const netInterface = interfaces[name]
    if (!netInterface) continue
    for (const details of netInterface) {
      if (details.internal) continue
      if (details.family !== "IPv4") continue
      return details.address
    }
  }
  return undefined
}
function getIPv4(addresses: string[] | undefined): string {
  if (!addresses || addresses.length === 0) {
    return ""
  }
  // Find the first address that looks like IPv4 (no colons)
  const ipv4 = addresses.find((addr) => !addr.includes(":"))
  return ipv4 || addresses[0]
}

function notifyUpdate() {
  if (!onUpdateCallback) {
    return
  }

  const pairedDevices = readDevices()
  const list: DiscoveredDevice[] = []

  // Add all currently discovered online devices
  for (const device of discoveredDevicesMap.values()) {
    const isPaired = pairedDevices.some((pd) => pd.deviceId === device.deviceId)
    list.push({
      ...device,
      isPaired,
      isOnline: true
    })
  }

  // Also include paired devices that are offline
  for (const pd of pairedDevices) {
    const isAlreadyAdded = list.some((d) => d.deviceId === pd.deviceId)
    if (!isAlreadyAdded) {
      list.push({
        deviceId: pd.deviceId,
        deviceName: pd.deviceName,
        ip: pd.ip,
        port: pd.port,
        isPaired: true,
        isOnline: false
      })
    }
  }

  onUpdateCallback(list)
}

export function startDiscovery(
  port: number,
  deviceId: string,
  deviceName: string,
  onUpdate: (devices: DiscoveredDevice[]) => void
) {
  onUpdateCallback = onUpdate
  
  if (!bonjourInstance) {
    const localIp = getLocalIPv4()
    bonjourInstance = new Bonjour(
      (localIp ? { bind: "0.0.0.0", interface: localIp } : undefined) as any,
      (err: any) => {
        console.error("Bonjour service error:", err)
      }
    )
  }

  // Publish our local service
  const serviceName = `MaiLocalPaste-${deviceName}-${deviceId.substring(0, 6)}`
  publishedService = bonjourInstance.publish({
    name: serviceName,
    type: "localpaste",
    protocol: "tcp",
    port,
    txt: {
      deviceId,
      deviceName,
      port: port.toString()
    }
  })

  // Start browsing for other LocalPaste instances
  serviceBrowser = bonjourInstance.find({ type: "localpaste", protocol: "tcp" })

  serviceBrowser.on("up", (service: any) => {
    const txt = service.txt || {}
    const remoteDeviceId = txt.deviceId
    const remoteDeviceName = txt.deviceName || service.name
    const remotePort = parseInt(txt.port || service.port.toString(), 10)
    const remoteIp = getIPv4(service.addresses) || service.referer?.address

    if (!remoteDeviceId || !remoteIp) {
      return
    }

    // Skip ourselves
    if (remoteDeviceId === deviceId) {
      return
    }

    discoveredDevicesMap.set(remoteDeviceId, {
      deviceId: remoteDeviceId,
      deviceName: remoteDeviceName,
      ip: remoteIp,
      port: remotePort,
      isPaired: false,
      isOnline: true
    })

    notifyUpdate()
  })

  serviceBrowser.on("down", (service: any) => {
    const txt = service.txt || {}
    const remoteDeviceId = txt.deviceId

    if (remoteDeviceId) {
      discoveredDevicesMap.delete(remoteDeviceId)
      notifyUpdate()
    }
  })

  // Initial notification
  notifyUpdate()
}

export function updateDiscoveryService(port: number, deviceId: string, deviceName: string) {
  if (publishedService) {
    publishedService.stop(() => {
      if (bonjourInstance && onUpdateCallback) {
        const serviceName = `MaiLocalPaste-${deviceName}-${deviceId.substring(0, 6)}`
        publishedService = bonjourInstance.publish({
          name: serviceName,
          type: "localpaste",
          protocol: "tcp",
          port,
          txt: {
            deviceId,
            deviceName,
            port: port.toString()
          }
        })
      }
    })
  }
}

export function stopDiscovery() {
  if (publishedService) {
    publishedService.stop()
    publishedService = null
  }

  if (serviceBrowser) {
    serviceBrowser.stop()
    serviceBrowser = null
  }

  if (bonjourInstance) {
    bonjourInstance.destroy()
    bonjourInstance = null
  }

  discoveredDevicesMap.clear()
}

export function triggerDiscoveryUpdate() {
  notifyUpdate()
}
