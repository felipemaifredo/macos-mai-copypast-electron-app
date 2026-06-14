//Libs
import { useState } from "react"

//Imports
import { Modal } from "../../Components/Modal/Modal"
import styles from "./Devices.module.css"

//Types
import type { DiscoveredDevice } from "../../../env"

type DevicesProps = {
  devices: DiscoveredDevice[]
  onGeneratePin: () => void
}

//Consts
const KeyIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
  </svg>
)

const EmptyDevicesIcon = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ opacity: 0.4, marginBottom: "10px" }}
  >
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
)

//Main
export const Devices = ({ devices, onGeneratePin }: DevicesProps) => {
  const [pairingDevice, setPairingDevice] = useState<DiscoveredDevice | null>(null)
  const [pinCode, setPinCode] = useState("")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleStartPairingClick(dev: DiscoveredDevice) {
    setPairingDevice(dev)
    setPinCode("")
    setError("")
    setIsSubmitting(false)
  }

  function handleCancelPairing() {
    setPairingDevice(null)
  }

  function handlePinChange(val: string) {
    // Keep only numbers and max 6 characters
    const numeric = val.replace(/\D/g, "")
    setPinCode(numeric.substring(0, 6))
  }

  function handleConnect() {
    if (pinCode.length !== 6) {
      setError("O PIN deve ter exatamente 6 dígitos")
      return
    }

    if (!pairingDevice) {
      return
    }

    setIsSubmitting(true)
    setError("")

    window.api
      .startPairing(pairingDevice.ip, pairingDevice.port, pinCode)
      .then(() => {
        // Pairing request sent. The websocket client module handles wait states and notifications.
        setPairingDevice(null)
      })
      .catch((err) => {
        setError(err.message || "Falha ao enviar solicitação de pareamento")
        setIsSubmitting(false)
      })
  }

  function handleRemoveDevice(deviceId: string) {
    window.api.removeDevice(deviceId)
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Dispositivos</h1>
        <button id="generate-pin-btn" className={styles.generateBtn} onClick={onGeneratePin}>
          <KeyIcon />
          <span>Gerar PIN de Conexão</span>
        </button>
      </header>

      <section className={styles.listSection}>
        <h2 className={styles.sectionTitle}>Na sua rede local</h2>
        
        {devices.length === 0 ? (
          <div className={styles.emptyState}>
            <EmptyDevicesIcon />
            <p>Nenhum dispositivo encontrado.</p>
            <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
              Verifique se o Mai LocalPaste está aberto em outro computador na mesma rede Wi-Fi/Ethernet.
            </p>
          </div>
        ) : (
          devices.map((dev) => (
            <div
              key={dev.deviceId}
              id={`device-${dev.deviceId}`}
              className={styles.deviceCard}
            >
              <div className={styles.deviceLeft}>
                <div
                  className={`${styles.statusDot} ${
                    dev.isOnline ? styles.statusDotOnline : styles.statusDotOffline
                  }`}
                  title={dev.isOnline ? "Online" : "Offline"}
                />
                <div className={styles.deviceMeta}>
                  <div className={styles.deviceNameRow}>
                    <span className={styles.deviceName}>{dev.deviceName}</span>
                    {dev.isPaired && <span className={styles.pairedBadge}>Pareado</span>}
                  </div>
                  <span className={styles.deviceSub}>
                    {dev.ip}:{dev.port} • ID: {dev.deviceId.substring(0, 8).toUpperCase()}
                  </span>
                </div>
              </div>

              <div className={styles.deviceRight}>
                {dev.isPaired ? (
                  <button
                    id={`unpair-btn-${dev.deviceId}`}
                    className={`${styles.actionBtn} ${styles.actionBtnRemove}`}
                    onClick={() => handleRemoveDevice(dev.deviceId)}
                  >
                    Remover
                  </button>
                ) : (
                  <button
                    id={`pair-btn-${dev.deviceId}`}
                    className={`${styles.actionBtn} ${styles.actionBtnPair}`}
                    disabled={!dev.isOnline}
                    style={{ opacity: dev.isOnline ? 1 : 0.5, cursor: dev.isOnline ? "pointer" : "default" }}
                    onClick={() => handleStartPairingClick(dev)}
                  >
                    Parear
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </section>

      {/* PIN Typing Dialog */}
      {pairingDevice && (
        <Modal title={`Conectar a ${pairingDevice.deviceName}`} onClose={handleCancelPairing}>
          <div className={styles.pinInputContainer}>
            <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: "1.4" }}>
              Insira o código PIN de 6 dígitos que está sendo exibido na tela de <strong>{pairingDevice.deviceName}</strong>:
            </p>
            <input
              id="pin-input-field"
              type="text"
              className={styles.pinInput}
              placeholder="000000"
              value={pinCode}
              onChange={(e) => handlePinChange(e.target.value)}
              disabled={isSubmitting}
              autoFocus
            />

            {error && (
              <p style={{ color: "var(--accent-danger)", fontSize: "12px", textAlign: "center" }}>
                {error}
              </p>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
              <button
                id="pin-cancel-btn"
                style={{
                  backgroundColor: "var(--bg-input)",
                  color: "var(--text-primary)",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "var(--radius-md)",
                  cursor: "pointer"
                }}
                onClick={handleCancelPairing}
                disabled={isSubmitting}
              >
                Cancelar
              </button>
              <button
                id="pin-connect-btn"
                style={{
                  backgroundColor: "var(--accent-primary)",
                  color: "#FFFFFF",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "var(--radius-md)",
                  cursor: isSubmitting ? "default" : "pointer",
                  opacity: isSubmitting ? 0.7 : 1
                }}
                onClick={handleConnect}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Conectando..." : "Conectar"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
