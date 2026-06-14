//Libs
import { clipboard } from "electron"

//Consts
const POLLING_INTERVAL_MS = 1000

//Vars
let pollingTimer: NodeJS.Timeout | null = null
let lastClipboardText = ""
let lastLocallyWrittenText = ""

//Funcs
export function startClipboardMonitor(onTextChange: (text: string) => void) {
  if (pollingTimer) {
    return
  }

  // Initialize with current clipboard content
  lastClipboardText = clipboard.readText()

  pollingTimer = setInterval(() => {
    const currentText = clipboard.readText()
    
    // If the text is empty or hasn't changed, ignore
    if (!currentText || currentText === lastClipboardText) {
      return
    }

    // If the text matches what we just wrote locally from the network, skip broadcast
    if (currentText === lastLocallyWrittenText) {
      lastClipboardText = currentText
      return
    }

    // Update state and trigger callback
    lastClipboardText = currentText
    onTextChange(currentText)
  }, POLLING_INTERVAL_MS)
}

export function stopClipboardMonitor() {
  if (pollingTimer) {
    clearInterval(pollingTimer)
    pollingTimer = null
  }
}

export function writeToClipboard(text: string) {
  lastLocallyWrittenText = text
  lastClipboardText = text
  clipboard.writeText(text)
}
