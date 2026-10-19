import { jsx as _jsx } from "react/jsx-runtime";
import { LanguageProvider } from './i18n/LanguageProvider';
import SiteShell from './intro/SiteShell';
import './App.css';
function App() {
    return (_jsx(LanguageProvider, { children: _jsx(SiteShell, {}) }));
}
export default App;
