//Libs
import WebSocket from "ws"
import { getActiveConnections } from "./server"
import { registerOutgoingConfirmation, confirmOutgoing } from "../pairing/manager"

//Vars
const clientSocketsMap = new Map<string, WebSocket>()
let onClipboardReceivedCallback: ((msg: any) => void) | null = null

//Funcs
export function setClientClipboardCallback(callback: (msg: any) => void) {
  onClipboardReceivedCallback = callback
}

export function connectToPairedDevice(
  remoteDeviceId: string,
  ip: string,
  port: number,
  localDeviceId: string,
  localDeviceName: string
) {
  // If already connected as client or server, skip
  if (clientSocketsMap.has(remoteDeviceId) || getActiveConnections().includes(remoteDeviceId)) {
    return
  }

  const url = `ws://${ip}:${port}`
  const ws = new WebSocket(url)

  ws.on("open", () => {
    // Send auth message
    ws.send(
      JSON.stringify({
        type: "auth",
        deviceId: localDeviceId,
        deviceName: localDeviceName
      })
    )
  })

  ws.on("message", (data) => {
    try {
      const msg = JSON.parse(data.toString())

      if (msg.type === "auth-response") {
        if (msg.success) {
          clientSocketsMap.set(remoteDeviceId, ws)
        } else {
          ws.close()
        }
        return
      }

      if (msg.type === "clipboard-sync") {
        if (onClipboardReceivedCallback) {
          onClipboardReceivedCallback(msg)
        }
        return
      }
    } catch (error) {
      ws.close()
    }
  })

  ws.on("close", () => {
    clientSocketsMap.delete(remoteDeviceId)
  })

  ws.on("error", () => {
    ws.close()
  })
}

export function startPairingWithDevice(
  ip: string,
  port: number,
  pin: string,
  localDeviceId: string,
  localDeviceName: string,
  localPort: number,
  onSuccess: (device: any) => void,
  onFailed: (reason: string) => void
) {
  const url = `ws://${ip}:${port}`
  const ws = new WebSocket(url)

  ws.on("open", () => {
    // Send pairing request
    ws.send(
      JSON.stringify({
        type: "pair-request",
        pin,
        deviceId: localDeviceId,
        deviceName: localDeviceName,
        port: localPort
      })
    )
  })

  ws.on("message", (data) => {
    try {
      const msg = JSON.parse(data.toString())

      if (msg.type === "pair-response") {
        if (msg.accepted && msg.deviceId) {
          // Device A accepted our request, now B's user must confirm pairing
          const remoteId = msg.deviceId
          const remoteName = msg.deviceName

          // Register confirmation flow in manager.ts
          registerOutgoingConfirmation(remoteId, remoteName, ip, port, (confirmed) => {
            if (confirmed) {
              // Confirm to A that B saved it as trusted
              ws.send(
                JSON.stringify({
                  type: "pair-confirm",
                  confirmed: true,
                  deviceId: localDeviceId,
                  port: localPort
                })
              )

              clientSocketsMap.set(remoteId, ws)
              
              // Bind message events for future clipboard syncs
              ws.removeAllListeners("message")
              ws.on("message", (newData) => {
                try {
                  const newMsg = JSON.parse(newData.toString())
                  if (newMsg.type === "clipboard-sync" && onClipboardReceivedCallback) {
                    onClipboardReceivedCallback(newMsg)
                  }
                } catch (e) {
                  ws.close()
                }
              })

              onSuccess({
                deviceId: remoteId,
                deviceName: remoteName,
                ip,
                port
              })
            } else {
              ws.send(
                JSON.stringify({
                  type: "pair-confirm",
                  confirmed: false,
                  deviceId: localDeviceId
                })
              )
              ws.close()
              onFailed("Cancelado pelo usuário local")
            }
          })
        } else {
          onFailed(msg.error || "Pareamento recusado pelo outro dispositivo")
          ws.close()
        }
      }
    } catch (e) {
      onFailed("Erro ao processar resposta do servidor")
      ws.close()
    }
  })

  ws.on("error", (err) => {
    onFailed(`Não foi possível conectar ao dispositivo: ${err.message}`)
  })
}

export function broadcastClipboardFromClient(message: any) {
  const dataString = JSON.stringify(message)
  for (const ws of clientSocketsMap.values()) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(dataString)
    }
  }
}

export function disconnectAllClients() {
  for (const ws of clientSocketsMap.values()) {
    ws.close()
  }
  clientSocketsMap.clear()
}

export function disconnectClient(deviceId: string) {
  const ws = clientSocketsMap.get(deviceId)
  if (ws) {
    ws.close()
    clientSocketsMap.delete(deviceId)
  }
}

export function getActiveClients() {
  const list: string[] = []
  for (const [deviceId, ws] of clientSocketsMap.entries()) {
    if (ws.readyState === WebSocket.OPEN) {
      list.push(deviceId)
    }
  }
  return list
}
