//Libs
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

//Imports
import App from "./App/App"
import "./index.css"

//Main
const rootElement = document.getElementById("root")
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
