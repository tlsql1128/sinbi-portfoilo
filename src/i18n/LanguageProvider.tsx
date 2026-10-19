import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { translations, type Language, type TranslationKey } from './translations'

const STORAGE_KEY = 'sinbi-language'

interface LanguageContextValue {
  language: Language
  setLanguage: (language: Language) => void
  t: (key: TranslationKey) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

function readLanguage(): Language {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ko'
  } catch {
    return 'ko'
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readLanguage)

  const value = useMemo<LanguageContextValue>(() => {
    const setLanguage = (next: Language) => {
      setLanguageState(next)
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        /* ignore private mode */
      }
    }

    return {
      language,
      setLanguage,
      t: (key) => translations[language][key],
    }
  }, [language])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useI18n() {
  const context = useContext(LanguageContext)
  if (context) return context

  return {
    language: 'ko' as const,
    setLanguage: () => {},
    t: (key: TranslationKey) => translations.ko[key],
  }
}
