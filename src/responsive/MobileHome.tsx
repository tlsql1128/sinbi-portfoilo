import { useCallback, useEffect, useRef, useState } from 'react'
import moCall from '../assets/images/mo/mo-call.webp'
import moAbout from '../assets/images/mo/mo-about.webp'
import moProject from '../assets/images/mo/mo-project.webp'
import moGallery from '../assets/images/mo/mo-gallery.webp'
import {
  MobileCalendarWidget,
  MobileMusicWidget,
  MobileTodoWidget,
  MobileWeatherWidget,
} from './MobileWidgets'
import MobileApps from './mobileApps/MobileApps'
import MobileCoachMarks from './MobileCoachMarks'
import MobileThemeDevControl from './MobileThemeDevControl'
import MobileThemeLayer from './MobileThemeLayer'
import {
  clearMobileCoachDone,
  hasMobileCoachDone,
  loadMobileTheme,
  nextMobileTheme,
  prevMobileTheme,
  saveMobileTheme,
  type MobileThemeId,
} from './mobileTheme'
import type { TouchAppId } from './TouchApps'
import { useMobileThemeGesture } from './useMobileThemeGesture'
import './mobile.css'
import './touchTheme.css'

/** iPhone-style home — JS branch: viewport ≤767px only (tablet 768–1024, PC ≥1025). */
type MobileHomeProps = {
  onChangeLanguage?: () => void
}

const MOBILE_DOCK = [
  { id: 'phone' as const, label: '전화', icon: moCall },
  { id: 'about' as const, label: '어바웃미', icon: moAbout },
  { id: 'projects' as const, label: '프로젝트', icon: moProject },
  { id: 'gallery' as const, label: '갤러리', icon: moGallery },
]

export default function MobileHome({ onChangeLanguage: _onChangeLanguage }: MobileHomeProps) {
  const [themeId, setThemeId] = useState<MobileThemeId>(() => loadMobileTheme())
  const [app, setApp] = useState<TouchAppId>('home')
  const [projectId, setProjectId] = useState<string | null>(null)
  const [coachOpen, setCoachOpen] = useState(false)
  const [gestureArmed, setGestureArmed] = useState(false)
  const gestureRef = useRef<HTMLDivElement>(null)

  const goNext = useCallback(() => {
    setThemeId((current) => {
      const next = nextMobileTheme(current)
      saveMobileTheme(next)
      return next
    })
  }, [])

  const goPrev = useCallback(() => {
    setThemeId((current) => {
      const next = prevMobileTheme(current)
      saveMobileTheme(next)
      return next
    })
  }, [])

  const gestureEnabled = app === 'home' && !coachOpen

  useMobileThemeGesture({
    enabled: gestureEnabled,
    targetRef: gestureRef,
    onPrev: goPrev,
    onNext: goNext,
    onArmedChange: setGestureArmed,
  })

  useEffect(() => {
    if (app !== 'home') return
    if (hasMobileCoachDone()) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => setCoachOpen(true), reduce ? 120 : 720)
    return () => window.clearTimeout(timer)
  }, [app])

  const open = (next: TouchAppId) => {
    setProjectId(null)
    setApp(next)
  }

  const closeApp = () => {
    setProjectId(null)
    setApp('home')
  }

  const replayCoach = () => {
    clearMobileCoachDone()
    setCoachOpen(true)
  }

  return (
    <div
      className={`touch-shell mobile-home${gestureArmed ? ' is-theme-armed' : ''}`}
      data-mobile-theme={themeId}
      data-wallpaper="flower"
    >
      <MobileThemeLayer themeId={themeId} />

      <div ref={gestureRef} className="mobile-home__gesture" aria-hidden="true" />

      <div className="mobile-home__main">
        <div className="mw-stack">
          <MobileCalendarWidget />
          <div className="mw-pair">
            <MobileTodoWidget />
            <MobileWeatherWidget />
          </div>
          <MobileMusicWidget onOpenProjects={() => open('projects')} />
        </div>
      </div>

      <nav className="ios-dock" aria-label="Dock">
        {MOBILE_DOCK.map((item) => (
          <button
            key={item.id}
            type="button"
            data-dock={item.id}
            aria-label={item.label}
            onClick={() => open(item.id)}
          >
            <img src={item.icon} alt="" draggable={false} />
          </button>
        ))}
      </nav>

      <MobileThemeDevControl
        themeId={themeId}
        onPrev={goPrev}
        onNext={goNext}
        onReplayCoach={replayCoach}
      />

      {coachOpen ? <MobileCoachMarks onClose={() => setCoachOpen(false)} /> : null}

      {app !== 'home' ? (
        <MobileApps
          app={app}
          projectId={projectId}
          onClose={closeApp}
          onOpenProject={(id) => {
            setProjectId(id)
            setApp('projects')
          }}
        />
      ) : null}
    </div>
  )
}
