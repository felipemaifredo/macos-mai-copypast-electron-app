//Imports
import styles from "./Sidebar.module.css"

//Types
type SidebarProps = {
  currentTab: "devices" | "history" | "settings"
  onTabChange: (tab: "devices" | "history" | "settings") => void
  deviceName: string
  deviceId: string
  isMac: boolean
}

//Consts
const LogoIcon = () => (
  <svg
    className={styles.logoIcon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
)

const DevicesIcon = () => (
  <svg
    className={styles.navIcon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
)

const HistoryIcon = () => (
  <svg
    className={styles.navIcon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 8v4l3 3" />
    <path d="M3.05 11a9 9 0 1 1 .5 4m-.5 5v-5h5" />
  </svg>
)

const SettingsIcon = () => (
  <svg
    className={styles.navIcon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
)

//Main
export const Sidebar = ({ currentTab, onTabChange, deviceName, deviceId, isMac }: SidebarProps) => {
  return (
    <aside className={`${styles.sidebar} ${isMac ? styles.macSidebar : ""}`}>
      <div className={styles.topSection}>
        <div className={styles.logo}>
          <LogoIcon />
          <span className={styles.logoText}>Mai LocalPaste</span>
        </div>

        <nav className={styles.nav}>
          <button
            id="nav-devices-btn"
            className={`${styles.navItem} ${currentTab === "devices" ? styles.navItemActive : ""}`}
            onClick={() => onTabChange("devices")}
          >
            <DevicesIcon />
            <span>Dispositivos</span>
          </button>

          <button
            id="nav-history-btn"
            className={`${styles.navItem} ${currentTab === "history" ? styles.navItemActive : ""}`}
            onClick={() => onTabChange("history")}
          >
            <HistoryIcon />
            <span>Histórico</span>
          </button>

          <button
            id="nav-settings-btn"
            className={`${styles.navItem} ${currentTab === "settings" ? styles.navItemActive : ""}`}
            onClick={() => onTabChange("settings")}
          >
            <SettingsIcon />
            <span>Configurações</span>
          </button>
        </nav>
      </div>

      <div className={styles.deviceInfo}>
        <span className={styles.deviceLabel}>Este Dispositivo</span>
        <span className={styles.deviceName} title={deviceName}>
          {deviceName || "Carregando..."}
        </span>
        <span className={styles.deviceId}>
          ID: {deviceId ? deviceId.substring(0, 8).toUpperCase() : "..."}
        </span>
      </div>
    </aside>
  )
}
