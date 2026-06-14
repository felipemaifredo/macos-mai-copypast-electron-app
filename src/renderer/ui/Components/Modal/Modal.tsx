//Libs
import { ReactNode } from "react"

//Imports
import styles from "./Modal.module.css"

//Types
type ModalProps = {
  title: string
  onClose: () => void
  children: ReactNode
}

//Consts
const CloseIcon = () => (
  <svg
    className={styles.closeIcon}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

//Main
export const Modal = ({ title, onClose, children }: ModalProps) => {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <span className={styles.title}>{title}</span>
          <button id="modal-close-btn" className={styles.closeButton} onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  )
}
