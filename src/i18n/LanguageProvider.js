import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useMemo, useState } from 'react';
import { translations } from './translations';
const STORAGE_KEY = 'sinbi-language';
const LanguageContext = createContext(null);
function readLanguage() {
    try {
        return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ko';
    }
    catch {
        return 'ko';
    }
}
export function LanguageProvider({ children }) {
    const [language, setLanguageState] = useState(readLanguage);
    const value = useMemo(() => {
        const setLanguage = (next) => {
            setLanguageState(next);
            try {
                localStorage.setItem(STORAGE_KEY, next);
            }
            catch {
                /* ignore private mode */
            }
        };
        return {
            language,
            setLanguage,
            t: (key) => translations[language][key],
        };
    }, [language]);
    return _jsx(LanguageContext.Provider, { value: value, children: children });
}
export function useI18n() {
    const context = useContext(LanguageContext);
    if (context)
        return context;
    return {
        language: 'ko',
        setLanguage: () => { },
        t: (key) => translations.ko[key],
    };
}
