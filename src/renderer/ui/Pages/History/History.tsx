//Libs
import { useState } from "react"

//Imports
import styles from "./History.module.css"

//Types
import type { HistoryItem } from "../../../env"

type HistoryProps = {
  items: HistoryItem[]
}

//Consts
const CopyIcon = () => (
  <svg
    width="12"
    height="12"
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

const TrashIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
)

const EmptyHistoryIcon = () => (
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
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
)

//Main
export const History = ({ items }: HistoryProps) => {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  function formatDateTime(timestamp: number) {
    const date = new Date(timestamp)
    return date.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    })
  }

  function handleCopyText(id: string, text: string) {
    window.api.copyText(text).then(() => {
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 1500)
    })
  }

  function handleDeleteItem(id: string) {
    window.api.deleteHistoryItem(id)
  }

  function handleClearHistory() {
    window.api.clearHistory()
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Histórico</h1>
        {items.length > 0 && (
          <button id="clear-history-btn" className={styles.clearBtn} onClick={handleClearHistory}>
            Limpar Histórico
          </button>
        )}
      </header>

      <section className={styles.historyList}>
        {items.length === 0 ? (
          <div className={styles.emptyState}>
            <EmptyHistoryIcon />
            <p>Seu histórico de sincronização está vazio.</p>
            <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "4px" }}>
              Qualquer texto copiado localmente ou recebido de outro dispositivo aparecerá aqui.
            </p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              id={`history-${item.id}`}
              className={styles.card}
            >
              <div className={styles.contentWrapper}>
                {item.content}
              </div>

              <div className={styles.footer}>
                <div className={styles.meta}>
                  <span>Origem: </span>
                  <span className={styles.origin}>{item.originName}</span>
                  <span>•</span>
                  <span className={styles.timestamp}>{formatDateTime(item.timestamp)}</span>
                </div>

                <div className={styles.actions}>
                  {copiedId === item.id && (
                    <span className={styles.copiedBadge} id={`copied-badge-${item.id}`}>
                      Copiado!
                    </span>
                  )}
                  <button
                    id={`copy-btn-${item.id}`}
                    className={`${styles.btn} ${styles.btnCopy}`}
                    onClick={() => handleCopyText(item.id, item.content)}
                  >
                    <CopyIcon />
                    <span>Copiar</span>
                  </button>

                  <button
                    id={`delete-btn-${item.id}`}
                    className={`${styles.btn} ${styles.btnDelete}`}
                    onClick={() => handleDeleteItem(item.id)}
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  )
}
