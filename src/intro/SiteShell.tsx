import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import introImage from '../assets/images/intro/in.webp'
import introImageMobile from '../assets/images/intro/mo-in.webp'
import ResponsiveShell from '../responsive/ResponsiveShell'
import { DEVICE_MOBILE_MAX } from '../responsive/useDeviceType'
import type { Language } from '../i18n/translations'
import { useI18n } from '../i18n/LanguageProvider'
import LanguageScreen from './LanguageScreen'
import WelcomeScreen from './WelcomeScreen'
import './SiteShell.css'

type Cover = 'welcome' | 'language'

const INTRO_STORAGE_KEY = 'sinbi-intro-done-v1'

function isMobileViewport() {
  return window.matchMedia(`(max-width: ${DEVICE_MOBILE_MAX}px)`).matches
}

/** PC/tablet: remember once. Mobile: show Welcome on every refresh. */
function hasCompletedIntro() {
  if (isMobileViewport()) return false
  try {
    return localStorage.getItem(INTRO_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function markIntroDone() {
  if (isMobileViewport()) return
  try {
    localStorage.setItem(INTRO_STORAGE_KEY, '1')
  } catch {
    /* private mode */
  }
}

export default function SiteShell() {
  const { setLanguage } = useI18n()
  const [cover, setCover] = useState<Cover | null>(() => (hasCompletedIntro() ? null : 'welcome'))
  const [desktopOn, setDesktopOn] = useState(() => hasCompletedIntro())
  const [leaving, setLeaving] = useState(false)
  const [backTarget, setBackTarget] = useState<'welcome' | 'desktop'>('welcome')
  const [welcomeKey, setWelcomeKey] = useState(0)
  const [languageFade, setLanguageFade] = useState(false)

  useEffect(() => {
    if (!leaving) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => {
      // Persist "intro done" only after the intro actually played and faded out.
      markIntroDone()
      setCover(null)
      setLeaving(false)
    }, reduce ? 0 : 700)
    return () => window.clearTimeout(timer)
  }, [leaving])

  const showLanguage = useCallback(() => {
    setLanguageFade(true)
    setCover('language')
  }, [])

  const finish = useCallback(
    (language: Language) => {
      setLanguage(language)
      setDesktopOn(true)
      setLeaving(true)
    },
    [setLanguage],
  )

  const openLanguage = useCallback(() => {
    setLanguageFade(false)
    setBackTarget('desktop')
    setLeaving(false)
    setCover('language')
  }, [])

  const replayIntro = useCallback(() => {
    setBackTarget('welcome')
    setLeaving(false)
    setWelcomeKey((key) => key + 1)
    setCover('welcome')
  }, [])

  return (
    <div className="site-shell">
      {desktopOn ? (
        <div className={`site-desktop${leaving || cover === null ? ' is-shown' : ''}`}>
          <ResponsiveShell onChangeLanguage={openLanguage} onReplayIntro={replayIntro} />
        </div>
      ) : null}

      {cover ? (
        <div
          className={`intro-overlay${leaving ? ' is-leaving' : ''}`}
          style={
            {
              '--intro-bg': `url(${introImage})`,
              '--intro-bg-mobile': `url(${introImageMobile})`,
            } as CSSProperties
          }
        >
          {cover === 'welcome' ? (
            <WelcomeScreen key={welcomeKey} onDone={showLanguage} />
          ) : (
            <LanguageScreen
              fadeIn={languageFade}
              onBack={() => {
                if (backTarget === 'desktop') {
                  setCover(null)
                  return
                }
                setWelcomeKey((key) => key + 1)
                setCover('welcome')
              }}
              onContinue={finish}
            />
          )}
        </div>
      ) : null}
    </div>
  )
}
