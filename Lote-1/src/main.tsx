import { createRoot } from 'react-dom/client'
import '@fontsource-variable/outfit'
import '@fontsource/barlow-condensed/latin-700.css'
import './style.css'
import App from './App'
createRoot(document.getElementById('root')!).render(<App />)
if (
  import.meta.env.PROD &&
  !('casinoArt' in globalThis) &&
  location.protocol !== 'file:' &&
  'serviceWorker' in navigator
)
  navigator.serviceWorker.register('./sw.js').catch(console.warn)
