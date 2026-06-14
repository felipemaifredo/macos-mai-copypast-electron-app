//Libs
import { useState } from "react"

//Imports
import styles from "./Settings.module.css"

//Types
import type { Settings } from "../../../env"

type SettingsProps = {
  settings: Settings
  onSaveSettings: (settings: Settings) => void
}

//Main
export const SettingsPage = ({ settings, onSaveSettings }: SettingsProps) => {
  const [deviceName, setDeviceName] = useState(settings.deviceName)
  const [port, setPort] = useState(settings.port.toString())
  const [startAtLogin, setStartAtLogin] = useState(settings.startAtLogin)
  const [enableHistory, setEnableHistory] = useState(settings.enableHistory)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [idCopied, setIdCopied] = useState(false)

  function handleCopyDeviceId() {
    window.api.copyText(settings.deviceId).then(() => {
      setIdCopied(true)
      setTimeout(() => setIdCopied(false), 1500)
    })
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const portNumber = parseInt(port, 10)
    if (isNaN(portNumber) || portNumber < 1024 || portNumber > 65535) {
      alert("A porta deve ser um número entre 1024 e 65535")
      return
    }

    onSaveSettings({
      deviceId: settings.deviceId,
      deviceName,
      port: portNumber,
      startAtLogin,
      enableHistory
    })

    setSaveSuccess(true)
    setTimeout(() => setSaveSuccess(false), 2500)
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Configurações</h1>
      </header>

      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="setting-device-id">
            ID do Dispositivo (Único)
          </label>
          <div className={styles.rowInputWithBtn}>
            <input
              id="setting-device-id"
              type="text"
              className={`${styles.input} ${styles.inputReadOnly}`}
              value={settings.deviceId}
              readOnly
            />
            <button
              id="copy-device-id-btn"
              type="button"
              className={styles.copyBtn}
              onClick={handleCopyDeviceId}
            >
              {idCopied ? "Copiado!" : "Copiar"}
            </button>
          </div>
          <span className={styles.description}>
            Identificador exclusivo deste computador na rede local.
          </span>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="setting-device-name">
            Nome do Dispositivo
          </label>
          <input
            id="setting-device-name"
            type="text"
            className={styles.input}
            value={deviceName}
            onChange={(e) => setDeviceName(e.target.value)}
            placeholder="Ex: Computador Felipe"
            required
          />
          <span className={styles.description}>
            Como este computador será exibido para os outros dispositivos Mai LocalPaste.
          </span>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label} htmlFor="setting-port">
            Porta Utilizada
          </label>
          <input
            id="setting-port"
            type="number"
            className={styles.input}
            value={port}
            onChange={(e) => setPort(e.target.value)}
            placeholder="48999"
            min="1024"
            max="65535"
            required
          />
          <span className={styles.description}>
            Porta TCP para o servidor WebSocket local e anúncio mDNS (Padrão: 48999).
          </span>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.checkboxContainer}>
            <input
              id="setting-start-login"
              type="checkbox"
              className={styles.checkbox}
              checked={startAtLogin}
              onChange={(e) => setStartAtLogin(e.target.checked)}
            />
            <span className={styles.label}>Iniciar com o sistema operacional</span>
          </label>
          <span className={styles.description} style={{ marginLeft: "26px" }}>
            Abre o Mai LocalPaste em segundo plano automaticamente ao ligar o computador.
          </span>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.checkboxContainer}>
            <input
              id="setting-enable-history"
              type="checkbox"
              className={styles.checkbox}
              checked={enableHistory}
              onChange={(e) => setEnableHistory(e.target.checked)}
            />
            <span className={styles.label}>Habilitar histórico local</span>
          </label>
          <span className={styles.description} style={{ marginLeft: "26px" }}>
            Mantém uma lista local das últimas 20 áreas de transferência compartilhadas.
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", marginTop: "10px" }}>
          <button id="save-settings-btn" type="submit" className={styles.saveBtn}>
            Salvar Configurações
          </button>
          {saveSuccess && (
            <span className={styles.saveFeedback} id="settings-saved-feedback">
              ✓ Configurações salvas com sucesso!
            </span>
          )}
        </div>
      </form>
    </div>
  )
}
