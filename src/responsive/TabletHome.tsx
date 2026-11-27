import { useCallback, useEffect, useRef, useState } from 'react'
import moAbout from '../assets/images/mo/mo-about.webp'
import moProject from '../assets/images/mo/mo-project.webp'
import { dockActions, type DockActionId } from '../data/dockActions'
import { tools } from '../data/tools'
import { openLocationGate } from '../intro/locationGate'
import { whenHomeReady } from '../intro/whenHomeReady'
import AboutWindow from '../components/HeroKV/AboutWindow'
import KvWallpaper from '../components/HeroKV/KvWallpaper'
import LeftRail from '../components/HeroKV/LeftRail'
import ProjectsWindow from '../components/HeroKV/ProjectsWindow'
import ToolDock from '../components/HeroKV/ToolDock'
import ToolModal from '../components/HeroKV/ToolModal'
import type { ModalOrigin } from '../components/HeroKV/types'
import WidgetStack from '../components/HeroKV/WidgetStack'
import {
  loadWallpaperPrefs,
  saveWallpaperPrefs,
  type WallpaperId,
  type WallpaperPrefs,
} from '../components/HeroKV/wallpaper'
import {
  clearTabletCoachDone,
  hasTabletCoachDone,
} from './tabletCoach'
import TabletCoachMarks from './TabletCoachMarks'
import TabletThemeDevControl from './TabletThemeDevControl'
import TabletThemeModeUi, {
  nextTabletWallpaper,
  prevTabletWallpaper,
  resolveTabletWallpaperId,
} from './TabletThemeModeUi'
import TouchStatusBar from './TouchStatusBar'
import { useTabletThemeMode } from './useTabletThemeMode'
import '../components/HeroKV/Calendar.css'
import '../components/HeroKV/CoachMarks.css'
import '../components/HeroKV/KvNewReadability.css'
import '../components/HeroKV/KvWallpaper.css'
import '../components/HeroKV/LeftRail.css'
import '../components/HeroKV/ProjectPlayer.css'
import '../components/HeroKV/ProjectTheme.css'
import '../components/HeroKV/ToolDock.css'
import '../components/HeroKV/ToolModal.css'
import '../components/HeroKV/Widgets.css'
import './tablet.css'
import './touchTheme.css'

type TabletHomeProps = {
  onChangeLanguage?: () => void
}

type OpenModal =
  | { kind: 'tool'; id: string }
  | { kind: 'action'; id: DockActionId }
  | null

function loadTabletWallpaperPrefs(): WallpaperPrefs {
  const prefs = loadWallpaperPrefs()
  const id = resolveTabletWallpaperId(prefs.id)
  return id === prefs.id ? prefs : { ...prefs, id }
}

/**
 * Tablet home = latest PC HeroKV desktop without MenuBar, reflowed for 768–1024.
 * Coach + theme mode are tablet-only. Flow is remapped to Flower in-session only
 * so PC-stored ribbon prefs are not rewritten on open. First visit / invalid
 * saved theme already fall back to Flower (WALLPAPER_DEFAULT_ID).
 */
export default function TabletHome({ onChangeLanguage: _onChangeLanguage }: TabletHomeProps) {
  const [wallpaper, setWallpaper] = useState<WallpaperPrefs>(() => loadTabletWallpaperPrefs())
  const [themeMode, setThemeMode] = useState(false)
  const themeSnapshotRef = useRef<WallpaperPrefs | null>(null)
  /** True once the user changes theme this session — avoids overwriting PC Flow on remapped Wave. */
  const themeDirtyRef = useRef(false)
  const gestureRef = useRef<HTMLDivElement>(null)

  const [coachOpen, setCoachOpen] = useState(false)

  const [projectsOpen, setProjectsOpen] = useState(false)
  const [projectsClosing, setProjectsClosing] = useState(false)
  const [launchProjectId, setLaunchProjectId] = useState<string | null>(null)
  const [launchToken, setLaunchToken] = useState(0)

  const [aboutOpen, setAboutOpen] = useState(false)
  const [aboutClosing, setAboutClosing] = useState(false)

  const [open, setOpen] = useState<OpenModal>(null)
  const [origin, setOrigin] = useState<ModalOrigin | null>(null)
  const [modalClosing, setModalClosing] = useState(false)

  const selectedTool = open?.kind === 'tool' ? tools.find((tool) => tool.id === open.id) : undefined
  const selectedAction = open?.kind === 'action' ? dockActions[open.id] : undefined
  /* Windows hide the dock; coach must NOT — spotlight needs real dock + icons visible. */
  const windowOpen = projectsOpen || aboutOpen || Boolean(open)
  const homeBlocked = windowOpen || coachOpen

  const applyWallpaper = useCallback((id: WallpaperId, persist: boolean) => {
    const safeId = resolveTabletWallpaperId(id)
    themeDirtyRef.current = true
    setWallpaper((current) => {
      const next = { ...current, id: safeId }
      if (persist) saveWallpaperPrefs(next)
      return next
    })
  }, [])

  const enterThemeMode = useCallback(() => {
    setWallpaper((current) => {
      themeSnapshotRef.current = current
      return current
    })
    setThemeMode(true)
  }, [])

  const confirmThemeMode = useCallback(() => {
    setWallpaper((current) => {
      if (themeDirtyRef.current) saveWallpaperPrefs(current)
      return current
    })
    themeSnapshotRef.current = null
    setThemeMode(false)
  }, [])

  const cancelThemeMode = useCallback(() => {
    const snapshot = themeSnapshotRef.current
    if (snapshot) {
      setWallpaper(snapshot)
      themeSnapshotRef.current = null
    }
    setThemeMode(false)
  }, [])

  useTabletThemeMode({
    enabled: themeMode || !homeBlocked,
    active: themeMode,
    targetRef: gestureRef,
    onEnter: enterThemeMode,
    onPrev: () => {
      themeDirtyRef.current = true
      setWallpaper((current) => ({ ...current, id: prevTabletWallpaper(current.id) }))
    },
    onNext: () => {
      themeDirtyRef.current = true
      setWallpaper((current) => ({ ...current, id: nextTabletWallpaper(current.id) }))
    },
    onCancel: cancelThemeMode,
  })

  useEffect(() => {
    // Intro → coach → location prompt. No coach to show → location may start now.
    if (hasTabletCoachDone()) {
      openLocationGate()
      return
    }
    if (homeBlocked || themeMode) return
    // Start as soon as the intro overlay is gone and the home is laid out.
    // Probe real boxes only: `.kv-files` is `display: contents` on tablet (0×0 rect).
    return whenHomeReady(
      [
        '.tablet-home .tool-dock',
        '.tablet-home .kv-file--projects.kv-file--app',
        '.tablet-home .kv-file--about.kv-file--app',
      ],
      () => setCoachOpen(true),
      { delay: 120, onTimeout: openLocationGate },
    )
  }, [homeBlocked, themeMode])

  const openProjects = (projectId?: string | null) => {
    if (themeMode) return
    if (aboutOpen) setAboutClosing(true)
    setOpen(null)
    setModalClosing(false)
    setLaunchProjectId(projectId ?? null)
    setLaunchToken((token) => token + 1)
    setProjectsClosing(false)
    setProjectsOpen(true)
  }

  const openAbout = () => {
    if (themeMode) return
    if (projectsOpen) setProjectsClosing(true)
    setOpen(null)
    setModalClosing(false)
    setAboutClosing(false)
    setAboutOpen(true)
  }

  const selectTool = (id: string, nextOrigin: ModalOrigin) => {
    if (themeMode || coachOpen) return
    setOrigin(nextOrigin)
    setModalClosing(false)
    setOpen({ kind: 'tool', id })
  }

  const selectAction = (id: DockActionId, nextOrigin: ModalOrigin) => {
    if (themeMode || coachOpen) return
    setOrigin(nextOrigin)
    setModalClosing(false)
    setOpen({ kind: 'action', id })
  }

  const stepTool = (direction: -1 | 1) => {
    const sequence: Exclude<OpenModal, null>[] = [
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
      return sequence[(index + direction + sequence.length) % sequence.length]
    })
  }

  const replayCoach = () => {
    clearTabletCoachDone()
    setThemeMode(false)
    setCoachOpen(true)
  }

  return (
    <div
      className={`hero-kv tablet-home touch-shell${themeMode ? ' is-theme-mode' : ''}${windowOpen ? ' is-app-open' : ''}${coachOpen ? ' is-coach-open' : ''}`}
      data-wallpaper={wallpaper.id}
      data-kv-experience="new"
      aria-label="Tablet home"
    >
      <KvWallpaper id={wallpaper.id} motionPlay={wallpaper.motionPlay} />
      <div ref={gestureRef} className="tablet-home__gesture" aria-hidden="true" />

      <header className="tablet-home__status">
        <TouchStatusBar showDate />
      </header>

      <div className="tablet-home__ui">
        <WidgetStack />
        <LeftRail
          wallpaperId={wallpaper.id}
          playerForceFull
          homeApps={{
            projectsSrc: moProject,
            aboutSrc: moAbout,
            projectsLabel: 'Projects',
            aboutLabel: 'About Me',
            hideLabels: true,
          }}
          onOpenProjects={() => openProjects()}
          onOpenAbout={openAbout}
          onOpenProject={(id) => openProjects(id)}
        />
      </div>

      <ToolDock
        activeId={!modalClosing && open?.kind === 'tool' ? open.id : null}
        activeActionId={!modalClosing && open?.kind === 'action' ? open.id : null}
        onSelect={selectTool}
        onSelectAction={selectAction}
      />

      {themeMode ? (
        <TabletThemeModeUi wallpaperId={wallpaper.id} onConfirm={confirmThemeMode} />
      ) : null}

      <TabletThemeDevControl
        wallpaperId={resolveTabletWallpaperId(wallpaper.id)}
        onPrev={() => applyWallpaper(prevTabletWallpaper(wallpaper.id), true)}
        onNext={() => applyWallpaper(nextTabletWallpaper(wallpaper.id), true)}
        onReplayCoach={replayCoach}
      />

      {coachOpen ? <TabletCoachMarks
          onClose={() => {
            setCoachOpen(false)
            openLocationGate()
          }}
        /> : null}

      {(selectedTool || selectedAction) && origin ? (
        <ToolModal
          origin={origin}
          isClosing={modalClosing}
          onClose={() => setModalClosing(true)}
          onCloseComplete={() => {
            setOpen(null)
            setOrigin(null)
            setModalClosing(false)
          }}
          tool={selectedTool}
          action={selectedAction}
          onPrev={() => stepTool(-1)}
          onNext={() => stepTool(1)}
        />
      ) : null}

      {projectsOpen ? (
        <ProjectsWindow
          isClosing={projectsClosing}
          wallpaperId={wallpaper.id}
          initialProjectId={launchProjectId}
          requestedProjectId={launchProjectId}
          requestedProjectToken={launchToken}
          onClose={() => setProjectsClosing(true)}
          onCloseComplete={() => {
            setProjectsOpen(false)
            setProjectsClosing(false)
            setLaunchProjectId(null)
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
            openProjects(id)
          }}
        />
      ) : null}
    </div>
  )
}
