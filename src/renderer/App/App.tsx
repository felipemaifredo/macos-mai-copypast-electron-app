//Libs
import { useState, useEffect } from "react"

//Imports
import { Sidebar } from "../ui/Components/Sidebar/Sidebar"
import { Devices } from "../ui/Pages/Devices/Devices"
import { History } from "../ui/Pages/History/History"
import { SettingsPage } from "../ui/Pages/Settings/Settings"
import { Modal } from "../ui/Components/Modal/Modal"
import styles from "./App.module.css"

//Types
import type { Settings, DiscoveredDevice, HistoryItem, PairingRequest } from "../env"

//Main
const App = () => {
  const [currentTab, setCurrentTab] = useState<"devices" | "history" | "settings">("devices")
  const [settings, setSettings] = useState<Settings | null>(null)
  const [discoveredDevices, setDiscoveredDevices] = useState<DiscoveredDevice[]>([])
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [pairingRequest, setPairingRequest] = useState<PairingRequest | null>(null)
  const [pairingStatusMessage, setPairingStatusMessage] = useState<string | null>(null)
  const [myPin, setMyPin] = useState<string>("")
  const [showPinModal, setShowPinModal] = useState<boolean>(false)

  useEffect(() => {
    window.api.getSettings().then((s) => setSettings(s))
    window.api.getHistory().then((h) => setHistory(h))

    const unsubDevices = window.api.onDevicesDiscovered((devices) => {
      setDiscoveredDevices(devices)
    })

    const unsubHistory = window.api.onHistoryUpdated((h) => {
      setHistory(h)
    })

    const unsubPairingRequest = window.api.onPairingRequest((request) => {
      setPairingRequest(request)
    })

    const unsubPairingSuccess = (device: any) => {
      setPairingStatusMessage(`Pareamento com ${device.deviceName} realizado com sucesso!`)
      setTimeout(() => setPairingStatusMessage(null), 3000)
      window.api.getSettings().then((s) => setSettings(s))
    }
    const unsubPairingSuccessRef = window.api.onPairingSuccess(unsubPairingSuccess)

    const unsubPairingFailed = (reason: string) => {
      setPairingStatusMessage(`Falha: ${reason}`)
      setTimeout(() => setPairingStatusMessage(null), 4000)
    }
    const unsubPairingFailedRef = window.api.onPairingFailed(unsubPairingFailed)

    return () => {
      unsubDevices()
      unsubHistory()
      unsubPairingRequest()
      unsubPairingSuccessRef()
      unsubPairingFailedRef()
    }
  }, [])

  function handleTabChange(tab: "devices" | "history" | "settings") {
    setCurrentTab(tab)
  }

  function handleAcceptPairing() {
    if (pairingRequest) {
      window.api.acceptPairing(pairingRequest.deviceId)
      setPairingRequest(null)
    }
  }

  function handleRejectPairing() {
    if (pairingRequest) {
      window.api.rejectPairing(pairingRequest.deviceId)
      setPairingRequest(null)
    }
  }

  function handleGeneratePin() {
    window.api.generatePin().then((pin) => {
      setMyPin(pin)
      setShowPinModal(true)
    })
  }

  function handleClosePinModal() {
    setShowPinModal(false)
  }

  function handleSaveSettings(updatedSettings: Settings) {
    window.api.updateSettings(updatedSettings).then((s) => {
      setSettings(s)
    })
  }

  return (
    <div className={styles.container}>
      <Sidebar
        currentTab={currentTab}
        onTabChange={handleTabChange}
        deviceName={settings?.deviceName || ""}
        deviceId={settings?.deviceId || ""}
        isMac={window.api.isMac}
      />

      <main className={styles.mainContent}>
        {window.api.isMac && <div className={styles.dragHeader} />}
        {currentTab === "devices" && (
          <Devices
            devices={discoveredDevices}
            onGeneratePin={handleGeneratePin}
          />
        )}

        {currentTab === "history" && <History items={history} />}

        {currentTab === "settings" && settings && (
          <SettingsPage settings={settings} onSaveSettings={handleSaveSettings} />
        )}

        {pairingStatusMessage && (
          <div
            id="toast-message"
            className={`${styles.toast} ${
              pairingStatusMessage.startsWith("Falha") ? styles.toastError : styles.toastSuccess
            }`}
          >
            {pairingStatusMessage}
          </div>
        )}
      </main>

      {/* Incoming / Outgoing Pairing Modals */}
      {pairingRequest && (
        <Modal
          title={pairingRequest.isOutgoing ? "Confirmar Pareamento" : "Solicitação de Pareamento"}
          onClose={handleRejectPairing}
        >
          <div style={{ fontSize: "14px", lineHeight: "1.6", color: "var(--text-primary)" }}>
            {pairingRequest.isOutgoing ? (
              <p>
                O dispositivo <strong>{pairingRequest.deviceName}</strong> ({pairingRequest.ip}) aceitou seu PIN. Deseja concluir a conexão?
              </p>
            ) : (
              <p>
                O dispositivo <strong>{pairingRequest.deviceName}</strong> ({pairingRequest.ip}) está tentando se conectar e informou o PIN correto. Deseja aceitar?
              </p>
            )}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                marginTop: "20px"
              }}
            >
              <button
                id="modal-reject-btn"
                style={{
                  backgroundColor: "var(--accent-danger)",
                  color: "#FFFFFF",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "var(--radius-md)",
                  cursor: "pointer"
                }}
                onClick={handleRejectPairing}
              >
                {pairingRequest.isOutgoing ? "Recusar" : "Rejeitar"}
              </button>
              <button
                id="modal-accept-btn"
                style={{
                  backgroundColor: "var(--accent-success)",
                  color: "#FFFFFF",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "var(--radius-md)",
                  cursor: "pointer"
                }}
                onClick={handleAcceptPairing}
              >
                {pairingRequest.isOutgoing ? "Confirmar" : "Aceitar"}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Generated PIN Modal */}
      {showPinModal && (
        <Modal title="Código de Pareamento" onClose={handleClosePinModal}>
          <div style={{ textAlign: "center", padding: "10px 0" }}>
            <p style={{ color: "var(--text-secondary)", fontSize: "13px", marginBottom: "12px" }}>
              Insira este PIN de 6 dígitos no outro dispositivo para iniciar o pareamento:
            </p>
            <div
              id="generated-pin-display"
              style={{
                fontSize: "36px",
                fontWeight: "bold",
                letterSpacing: "4px",
                color: "var(--accent-primary)",
                backgroundColor: "var(--bg-primary)",
                padding: "16px",
                borderRadius: "var(--radius-md)",
                display: "inline-block",
                border: "1px solid var(--border-active)",
                fontFamily: "monospace"
              }}
            >
              {myPin}
            </div>
            <p style={{ color: "var(--text-muted)", fontSize: "11px", marginTop: "12px" }}>
              Aguardando conexão...
            </p>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default App
