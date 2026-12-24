import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import ErrorBoundary from './components/common/ErrorBoundary.jsx'
import { applyTheme, getStoredThemeId } from './data/themes.js'
import './styles/variables.css'
import './styles/global.css'
import './styles/menu-streak.css'
import './styles/calendar.css'
import './styles/dreamy-background.css'
import './styles/settings.css'
import './styles/app-shell.css'
import './styles/home.css'
import './styles/music-player.css'
import './styles/upgrade.css'

applyTheme(getStoredThemeId())

if ('serviceWorker' in navigator && import.meta.env.PROD) window.addEventListener('load', () => navigator.serviceWorker.register(`/sw.js?v=${__APP_VERSION__}`).catch(error => console.warn('Service worker registration failed', error)))

createRoot(document.getElementById('root')).render(<React.StrictMode><ErrorBoundary><App /></ErrorBoundary></React.StrictMode>)
