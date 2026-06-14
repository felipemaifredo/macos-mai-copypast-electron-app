//Libs
import { WebSocketServer, WebSocket } from "ws"
import { IncomingMessage } from "http"
import { readDevices } from "../storage/store"
import { handleIncomingPairing, acceptIncoming, rejectIncoming } from "../pairing/manager"

//Types
type CustomWebSocket = WebSocket & {
  isAuth?: boolean
  deviceId?: string
  deviceName?: string
  remoteIp?: string
}

//Vars
let wss: WebSocketServer | null = null
const activeSocketsMap = new Map<string, CustomWebSocket>()
let onClipboardReceivedCallback: ((msg: any) => void) | null = null
let onPairingSuccessCallback: ((device: any) => void) | null = null
let onPairingFailedCallback: ((reason: string) => void) | null = null

//Funcs
function cleanIp(ip: string) {
  if (!ip) {
    return ""
  }
  if (ip.startsWith("::ffff:")) {
    return ip.substring(7)
  }
  if (ip === "::1") {
    return "127.0.0.1"
  }
  return ip
}

export function startWebSocketServer(
  port: number,
  localDeviceId: string,
  localDeviceName: string,
  onClipboardReceived: (msg: any) => void,
  onPairingSuccess: (device: any) => void,
  onPairingFailed: (reason: string) => void
) {
  onClipboardReceivedCallback = onClipboardReceived
  onPairingSuccessCallback = onPairingSuccess
  onPairingFailedCallback = onPairingFailed

  try {
    wss = new WebSocketServer({ port })
  } catch (error: any) {
    onPairingFailedCallback(`Falha ao iniciar servidor WebSocket na porta ${port}: ${error.message}`)
    return null
  }

  wss.on("connection", (socket: CustomWebSocket, req: IncomingMessage) => {
    const rawIp = req.socket.remoteAddress || ""
    const remoteIp = cleanIp(rawIp)
    socket.remoteIp = remoteIp

    socket.on("message", (data) => {
      try {
        const msg = JSON.parse(data.toString())

        if (msg.type === "auth") {
          // Client wants to authenticate using a previously paired deviceId
          const pairedDevices = readDevices()
          const isPaired = pairedDevices.some((d) => d.deviceId === msg.deviceId)

          if (isPaired) {
            socket.isAuth = true
            socket.deviceId = msg.deviceId
            socket.deviceName = msg.deviceName
            activeSocketsMap.set(msg.deviceId, socket)

            socket.send(JSON.stringify({ type: "auth-response", success: true }))
          } else {
            socket.send(JSON.stringify({ type: "auth-response", success: false, error: "Não pareado" }))
            socket.close()
          }
          return
        }

        if (msg.type === "pair-request") {
          // Initiate pairing flow on this incoming socket
          const pin = msg.pin
          const remoteDeviceId = msg.deviceId
          const remoteDeviceName = msg.deviceName
          const remotePort = msg.port

          const validPin = handleIncomingPairing(
            remoteDeviceId,
            remoteDeviceName,
            remoteIp,
            remotePort,
            pin,
            (accepted) => {
              if (accepted) {
                // Save locally first
                acceptIncoming(remoteDeviceId, { deviceId: localDeviceId, deviceName: localDeviceName })

                // Send success response
                socket.send(
                  JSON.stringify({
                    type: "pair-response",
                    accepted: true,
                    deviceId: localDeviceId,
                    deviceName: localDeviceName
                  })
                )
              } else {
                rejectIncoming(remoteDeviceId)
                socket.send(JSON.stringify({ type: "pair-response", accepted: false, error: "Pareamento recusado" }))
                socket.close()
              }
            }
          )

          if (!validPin) {
            socket.send(JSON.stringify({ type: "pair-response", accepted: false, error: "PIN incorreto" }))
            socket.close()
          }
          return
        }

        if (msg.type === "pair-confirm") {
          // Client B has saved A as paired and confirms pairing
          if (msg.confirmed && msg.deviceId) {
            socket.isAuth = true
            socket.deviceId = msg.deviceId
            socket.deviceName = msg.deviceName
            activeSocketsMap.set(msg.deviceId, socket)

            if (onPairingSuccessCallback) {
              onPairingSuccessCallback({
                deviceId: msg.deviceId,
                deviceName: msg.deviceName,
                ip: remoteIp,
                port: msg.port || 48999
              })
            }
          } else {
            socket.close()
          }
          return
        }

        if (msg.type === "clipboard-sync") {
          // Received clipboard sync. Socket must be authenticated
          if (!socket.isAuth || !socket.deviceId) {
            socket.close()
            return
          }

          if (onClipboardReceivedCallback) {
            onClipboardReceivedCallback(msg)
          }

          // Broadcast to other paired devices
          broadcastToPairedDevices(msg, socket.deviceId)
          return
        }
      } catch (e: any) {
        socket.close()
      }
    })

    socket.on("close", () => {
      if (socket.deviceId) {
        activeSocketsMap.delete(socket.deviceId)
      }
    })

    socket.on("error", () => {
      socket.close()
    })
  })

  return wss
}

export function broadcastToPairedDevices(message: any, excludeDeviceId?: string) {
  const dataString = JSON.stringify(message)
  for (const [deviceId, socket] of activeSocketsMap.entries()) {
    if (deviceId === excludeDeviceId) {
      continue
    }

    if (socket.readyState === WebSocket.OPEN && socket.isAuth) {
      socket.send(dataString)
    }
  }
}

export function stopWebSocketServer() {
  for (const socket of activeSocketsMap.values()) {
    socket.close()
  }
  activeSocketsMap.clear()

  if (wss) {
    wss.close()
    wss = null
  }
}

export function getActiveConnections() {
  const list: string[] = []
  for (const [deviceId, socket] of activeSocketsMap.entries()) {
    if (socket.readyState === WebSocket.OPEN && socket.isAuth) {
      list.push(deviceId)
    }
  }
  return list
}
