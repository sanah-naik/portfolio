import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource-variable/atkinson-hyperlegible-next'
import '@fontsource/kalam/latin-400.css'
import App from './App.jsx'
import './styles.css'
import { blinkFavicon } from './lib/favicon'

blinkFavicon()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
