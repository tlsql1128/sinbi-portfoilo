import { useCallback, useEffect, useRef, useState } from 'react'
import { dockActions, type DockActionId } from '../../data/dockActions'
import { projectIdFromPath, type ProjectFilter } from '../../data/projects'
import { tools } from '../../data/tools'
import { openLocationGate } from '../../intro/locationGate'
import { whenHomeReady } from '../../intro/whenHomeReady'
import MenuBar from '../MenuBar/MenuBar'
import CoachMarks from './CoachMarks'
import { hasPcCoachDone, markPcCoachDone } from './pcCoach'
import KvWallpaper from './KvWallpaper'
import LeftRail from './LeftRail'
import PortfolioType from './PortfolioType'
import AboutWindow from './AboutWindow'
import ProjectsWindow from './ProjectsWindow'
import ToolDock from './ToolDock'
import ToolModal from './ToolModal'
import WidgetStack from './WidgetStack'
import type { ModalOrigin } from './types'
import { prefetchKvRibbonAssets } from './kvRibbonAssets'
import { loadWallpaperPrefs, saveWallpaperPrefs, type WallpaperId, type WallpaperPrefs } from './wallpaper'
import './HeroKV.css'
import './KvNewReadability.css'
import './ProjectTheme.css'

prefetchKvRibbonAssets()

type OpenModal =
  | { kind: 'tool'; id: string }
  | { kind: 'action'; id: DockActionId }

function usePathname() {
  const [pathname, setPathname] = useState(() => window.location.pathname)

  useEffect(() => {
    const sync = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', sync)

    const { pushState, replaceState } = window.history
    window.history.pushState = function (...args: Parameters<History['pushState']>) {
      pushState.apply(this, args)
      sync()
    }
    window.history.replaceState = function (...args: Parameters<History['replaceState']>) {
      replaceState.apply(this, args)
      sync()
    }

    return () => {
      window.removeEventListener('popstate', sync)
      window.history.pushState = pushState
      window.history.replaceState = replaceState
    }
  }, [])

  return pathname
}

interface HeroKVProps {
  onChangeLanguage?: () => void
  onReplayIntro?: () => void
}

function HeroKVDesktop({ onChangeLanguage, onReplayIntro }: HeroKVProps) {
  const [open, setOpen] = useState<OpenModal | null>(null)
  const [isClosing, setIsClosing] = useState(false)
  const pathname = usePathname()
  const projectDetailId = projectIdFromPath(pathname)
  const isProjectDetail = projectDetailId !== null
  const [projectsOpen, setProjectsOpen] = useState(() => projectIdFromPath(window.location.pathname) !== null)
  const [launchProjectId, setLaunchProjectId] = useState<string | null>(null)
  const [launchProjectToken, setLaunchProjectToken] = useState(0)
  const [launchCategory, setLaunchCategory] = useState<ProjectFilter | null>(null)
  const [projectListKey, setProjectListKey] = useState(0)
  const initialProjectId = projectIdFromPath(window.location.pathname)
  const [projectsClosing, setProjectsClosing] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(false)
  const [aboutClosing, setAboutClosing] = useState(false)
  const [origin, setOrigin] = useState<ModalOrigin | null>(null)
  const [guideOpen, setGuideOpen] = useState(false)
  const [wallpaper, setWallpaper] = useState<WallpaperPrefs>(() => loadWallpaperPrefs())
  const openRef = useRef<string | null>(null)

  const changeWallpaper = useCallback((id: WallpaperId) => {
    setWallpaper((current) => {
      const next = { ...current, id }
      saveWallpaperPrefs(next)
      return next
    })
  }, [])

  const changeMotionPlay = useCallback((motionPlay: boolean) => {
    setWallpaper((current) => {
      const next = { ...current, motionPlay }
      saveWallpaperPrefs(next)
      return next
    })
  }, [])

  const selectedTool =
    open?.kind === 'tool' ? (tools.find((tool) => tool.id === open.id) ?? null) : null
  const selectedAction = open?.kind === 'action' ? dockActions[open.id] : null

  const openFrom = useCallback((id: string, nextOrigin: ModalOrigin, next: OpenModal) => {
    if (openRef.current === null) setOrigin(nextOrigin)
    openRef.current = id
    setIsClosing(false)
    setOpen(next)
  }, [])

  const selectTool = useCallback(
    (id: string, nextOrigin: ModalOrigin) => {
      openFrom(id, nextOrigin, { kind: 'tool', id })
    },
    [openFrom],
  )

  const selectAction = useCallback(
    (id: DockActionId, nextOrigin: ModalOrigin) => {
      openFrom(id, nextOrigin, { kind: 'action', id })
    },
    [openFrom],
  )

  const stepTool = useCallback((direction: -1 | 1) => {
    const sequence: OpenModal[] = [
      ...tools.map((tool) => ({ kind: 'tool' as const, id: tool.id })),
      { kind: 'action', id: 'images' },
      { kind: 'action', id: 'contact' },
    ]

    setOpen((current) => {
      if (!current) return current
      const index = sequence.findIndex(
        (item) => item.kind === current.kind && item.id === current.id,
      )
      if (index < 0) return current
      const next = sequence[(index + direction + sequence.length) % sequence.length]
      openRef.current = next.id
      return next
    })
  }, [])

  const requestClose = useCallback(() => {
    setIsClosing(true)
  }, [])

  const openProjectFolder = useCallback(() => {
    if (aboutOpen) setAboutClosing(true)
    setProjectsClosing(false)
    setLaunchCategory(null)
    setProjectsOpen(true)
  }, [aboutOpen])

  const openAboutFolder = useCallback(() => {
    if (projectsOpen) setProjectsClosing(true)
    setAboutClosing(false)
    setAboutOpen(true)
  }, [projectsOpen])

  const openProjectCategory = useCallback((category: ProjectFilter) => {
    if (aboutOpen) setAboutClosing(true)
    setProjectsClosing(false)
    setLaunchProjectId(null)
    setLaunchCategory(category)
    setProjectListKey((key) => key + 1)
    setProjectsOpen(true)
  }, [aboutOpen])

  const goHome = useCallback(() => {
    if (openRef.current) setIsClosing(true)
    if (projectsOpen) setProjectsClosing(true)
    if (aboutOpen) setAboutClosing(true)
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/')
    }
  }, [projectsOpen, aboutOpen])

  const closeGuide = useCallback(() => {
    markPcCoachDone()
    setGuideOpen(false)
    openLocationGate()
  }, [])

  // First visit: coach marks start right after the intro, then the location prompt.
  useEffect(() => {
    if (isProjectDetail || hasPcCoachDone()) {
      openLocationGate()
      return
    }
    return whenHomeReady(
      ['.menu-bar', '.kv-files', '.tool-dock'],
      () => setGuideOpen(true),
      { delay: 200, onTimeout: openLocationGate },
    )
  }, [isProjectDetail])

  const completeClose = useCallback(() => {
    openRef.current = null
    setOpen(null)
    setIsClosing(false)
    setOrigin(null)
  }, [])

  return (
    <section
      className="hero-kv"
      data-kv-experience="new"
      data-wallpaper={wallpaper.id}
      aria-label="Key Visual"
    >
      <KvWallpaper id={wallpaper.id} motionPlay={wallpaper.motionPlay} />

      {isProjectDetail ? null : (
        <MenuBar
          overlay
          onContact={(origin) => selectAction('contact', origin)}
          onOpenAbout={() => openAboutFolder()}
          onOpenProjects={(category) => openProjectCategory(category)}
          onHome={goHome}
          onChangeLanguage={onChangeLanguage}
          onReplayIntro={onReplayIntro}
          onOpenGuide={() => setGuideOpen(true)}
          wallpaperId={wallpaper.id}
          onWallpaperChange={changeWallpaper}
          motionPlay={wallpaper.motionPlay}
          onMotionPlayChange={changeMotionPlay}
        />
      )}

      {isProjectDetail ? null : (
        <div className="hero-kv__ui">
          <LeftRail
            wallpaperId={wallpaper.id}
            onOpenProjects={openProjectFolder}
            onOpenAbout={openAboutFolder}
            onOpenProject={(id) => {
              if (aboutOpen) setAboutClosing(true)
              setProjectsClosing(false)
              setLaunchCategory(null)
              setLaunchProjectId(id)
              setLaunchProjectToken((token) => token + 1)
              setProjectsOpen(true)
              const nextPath = `/projects/${id}`
              if (window.location.pathname !== nextPath) {
                window.history.pushState({ projectId: id }, '', nextPath)
              }
            }}
          />
          <WidgetStack />
          <PortfolioType />
        </div>
      )}

      {(selectedTool || selectedAction) && origin && (
        <ToolModal
          origin={origin}
          isClosing={isClosing}
          onClose={requestClose}
          onCloseComplete={completeClose}
          tool={selectedTool ?? undefined}
          action={selectedAction ?? undefined}
          onPrev={() => stepTool(-1)}
          onNext={() => stepTool(1)}
        />
      )}

      {projectsOpen ? (
        <ProjectsWindow
          key={projectListKey}
          isClosing={projectsClosing}
          wallpaperId={wallpaper.id}
          initialProjectId={launchProjectId ?? initialProjectId}
          initialCategory={launchCategory}
          requestedProjectId={launchProjectId}
          requestedProjectToken={launchProjectToken}
          onClose={() => setProjectsClosing(true)}
          onCloseComplete={() => {
            setProjectsOpen(false)
            setProjectsClosing(false)
          }}
        />
      ) : null}

      {aboutOpen ? (
        <AboutWindow
          isClosing={aboutClosing}
          wallpaperId={wallpaper.id}
          onClose={() => setAboutClosing(true)}
          onCloseComplete={() => {
            setAboutOpen(false)
            setAboutClosing(false)
          }}
          onOpenProject={(id) => {
            setAboutClosing(true)
            setProjectsClosing(false)
            setLaunchCategory(null)
            setLaunchProjectId(id)
            setLaunchProjectToken((token) => token + 1)
            setProjectsOpen(true)
            const nextPath = `/projects/${id}`
            if (window.location.pathname !== nextPath) {
              window.history.pushState({ projectId: id }, '', nextPath)
            }
          }}
        />
      ) : null}

      {isProjectDetail ? null : (
        <ToolDock
          activeId={!isClosing && open?.kind === 'tool' ? open.id : null}
          activeActionId={!isClosing && open?.kind === 'action' ? open.id : null}
          onSelect={selectTool}
          onSelectAction={selectAction}
        />
      )}
      {guideOpen ? <CoachMarks onClose={closeGuide} /> : null}
    </section>
  )
}

export default function HeroKV(props: HeroKVProps) {
  return <HeroKVDesktop {...props} />
}
