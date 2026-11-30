import { createRoot } from 'react-dom/client'
import App from './App'
import { initThemeFlashPrevention } from './context/ThemeContext'
import './index.css'

initThemeFlashPrevention()

createRoot(document.getElementById('root')!).render(<App />)
