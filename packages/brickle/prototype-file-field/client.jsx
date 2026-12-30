import { hydrateRoot } from 'react-dom/client'
import { App } from './app.jsx'
const params = new URLSearchParams(location.search)
window.hydrate = () => hydrateRoot(document.getElementById('root'), <App mode={params.get('mode') ?? 'native'} />, { onRecoverableError: (e) => (window.__errors ??= []).push(String(e)) })
if (!params.has('hold')) window.hydrate()
