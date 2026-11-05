import { LanguageProvider } from './i18n/LanguageProvider'
import SiteShell from './intro/SiteShell.tsx'
import './App.css'

function App() {
  return (
    <LanguageProvider>
      <SiteShell />
    </LanguageProvider>
  )
}

export default App
