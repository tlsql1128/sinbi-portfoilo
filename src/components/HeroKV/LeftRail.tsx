import { useEffect, useRef, useState } from 'react'
import cheongyeonPin from '../../assets/images/pins/cheongyeon.webp'
import poppiPin from '../../assets/images/pins/poppi.webp'
import sentinelPin from '../../assets/images/pins/sentinelarospace.webp'
import washfactoryPin from '../../assets/images/pins/washfactory.webp'
import { projects } from '../../data/projects'
import { folderIconsForWallpaper } from './folderTheme'
import ProjectPlayer from './ProjectPlayer'
import { KV_PREVIEW_MODE } from './kvPreviewMode'
import type { WallpaperId } from './wallpaper'
import './LeftRail.css'

const SHOWCASE_IDS = ['cheongyeon', 'sentinel', 'poppi', 'washfactory'] as const
const SHOWCASE_INTERVAL = 4800
const SHOWCASE_PINS: Record<(typeof SHOWCASE_IDS)[number], string> = {
  cheongyeon: cheongyeonPin,
  sentinel: sentinelPin,
  poppi: poppiPin,
  washfactory: washfactoryPin,
}
const SHOWCASE_NOTES: Record<(typeof SHOWCASE_IDS)[number], string> = {
  cheongyeon: '팀 프로젝트',
  sentinel: '웹사이트',
  poppi: '팀 프로젝트',
  washfactory: '랜딩 페이지',
}

const showcase = SHOWCASE_IDS.flatMap((id) => {
  const project = projects.find((item) => item.id === id)
  return project ? [project] : []
})

type ShowcaseId = (typeof SHOWCASE_IDS)[number]

interface LeavingSheet {
  id: ShowcaseId
  image: string
  name: string
  number: number
}

interface LeftRailProps {
  onOpenProjects: () => void
  onOpenAbout: () => void
  onOpenProject: (id: string) => void
  wallpaperId: WallpaperId
  /** Tablet-only: fixed home-app icons (ignores theme folders). PC omits this. */
  homeApps?: {
    projectsSrc: string
    aboutSrc: string
    projectsLabel?: string
    aboutLabel?: string
    /** Hide the visible caption (the label stays as aria-label; layout space is kept by CSS). */
    hideLabels?: boolean
  }
  /** Tablet-only: same full music-widget layout on every theme. */
  playerForceFull?: boolean
}

function ProjectSnapshot({ onOpenProject }: Pick<LeftRailProps, 'onOpenProject'>) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [leavingPin, setLeavingPin] = useState<string | null>(null)
  const [leavingSheet, setLeavingSheet] = useState<LeavingSheet | null>(null)
  const current = showcase[index]
  const pinSrc = current ? SHOWCASE_PINS[current.id as ShowcaseId] : ''
  const pinSrcRef = useRef(pinSrc)
  const shownRef = useRef({ project: current, number: index + 1 })

  useEffect(() => {
    if (!pinSrc || pinSrc === pinSrcRef.current) return
    setLeavingPin(pinSrcRef.current)
    pinSrcRef.current = pinSrc
    const timer = window.setTimeout(() => setLeavingPin(null), 520)
    return () => window.clearTimeout(timer)
  }, [pinSrc])

  useEffect(() => {
    const previous = shownRef.current
    if (!current || !previous.project || previous.project.id === current.id) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shownRef.current = { project: current, number: index + 1 }
      return
    }
    const previousId = previous.project.id as ShowcaseId
    setLeavingSheet({
      id: previousId,
      image: previous.project.image ?? '',
      name: previous.project.name,
      number: previous.number,
    })
    shownRef.current = { project: current, number: index + 1 }
    const timer = window.setTimeout(() => setLeavingSheet(null), 720)
    return () => window.clearTimeout(timer)
  }, [current, index])

  useEffect(() => {
    if (paused || showcase.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % showcase.length)
    }, SHOWCASE_INTERVAL)
    return () => window.clearInterval(timer)
  }, [paused])

  const openCurrent = () => {
    if (!current) return
    onOpenProject(current.id)
  }

  return (
      <div
        className="kv-snapshot-wrap"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <section className={`kv-snapshot${current ? ` is-${current.id}` : ''}`}>
          {leavingPin ? (
            <img className="kv-snapshot__pin is-leaving" src={leavingPin} alt="" draggable={false} />
          ) : null}
          {pinSrc ? <img className="kv-snapshot__pin" src={pinSrc} alt="" draggable={false} /> : null}
          {current ? (
            <button
              type="button"
              className="kv-snapshot__stage"
              onClick={openCurrent}
              aria-label={`${current.name} 프로젝트 열기`}
            >
              <span className={`kv-snapshot__slide${leavingSheet ? ' is-incoming' : ''}`}>
                {current.image ? (
                  <img className="kv-snapshot__shot" src={current.image} alt="" draggable={false} />
                ) : null}
              </span>
              {leavingSheet?.image ? (
                <span className="kv-snapshot__slide is-leaving" key={leavingSheet.id}>
                  <img className="kv-snapshot__shot" src={leavingSheet.image} alt="" draggable={false} />
                </span>
              ) : null}
            </button>
          ) : null}
          {leavingSheet ? (
            <p className={`kv-snapshot__note is-${leavingSheet.id} is-leaving`}>
              <span className="kv-snapshot__note-title">
                {String(leavingSheet.number).padStart(2, '0')}. {leavingSheet.name}
              </span>
              <span className="kv-snapshot__note-kind">{SHOWCASE_NOTES[leavingSheet.id]}</span>
            </p>
          ) : null}
          {current ? (
            <p className={`kv-snapshot__note is-${current.id}`}>
              <span className="kv-snapshot__note-title">
                {String(index + 1).padStart(2, '0')}. {current.name}
              </span>
              <span className="kv-snapshot__note-kind">
                {SHOWCASE_NOTES[current.id as ShowcaseId]}
              </span>
            </p>
          ) : null}
        </section>
      </div>
  )
}

export default function LeftRail({
  onOpenProjects,
  onOpenAbout,
  onOpenProject,
  wallpaperId,
  homeApps,
  playerForceFull = false,
}: LeftRailProps) {
  const folders = folderIconsForWallpaper(wallpaperId)
  const projectsSrc = homeApps?.projectsSrc ?? folders.projects
  const aboutSrc = homeApps?.aboutSrc ?? folders.about
  const projectsLabel = homeApps?.projectsLabel ?? 'PROJECTS'
  const aboutLabel = homeApps?.aboutLabel ?? 'ABOUT ME'
  const asApp = Boolean(homeApps)
  const hideLabels = Boolean(homeApps?.hideLabels)

  return (
    <aside className="kv-side" aria-label="선택된 작업">
      {KV_PREVIEW_MODE === 'player' ? (
        <ProjectPlayer
          projects={showcase}
          onOpenProject={onOpenProject}
          wallpaperId={wallpaperId}
          forceFull={playerForceFull}
        />
      ) : (
        <ProjectSnapshot onOpenProject={onOpenProject} />
      )}

      <div className={`kv-files${asApp ? ' kv-files--apps' : ''}`}>
        <button
          type="button"
          className={`kv-file kv-file--projects${asApp ? ' kv-file--app' : ''}`}
          onClick={onOpenProjects}
          aria-label={hideLabels ? projectsLabel : undefined}
        >
          <span className="kv-file__icon">
            <img src={projectsSrc} alt="" draggable={false} />
          </span>
          <span className="kv-file__label">{hideLabels ? null : projectsLabel}</span>
        </button>
        <button
          type="button"
          className={`kv-file kv-file--about${asApp ? ' kv-file--app' : ''}`}
          onClick={onOpenAbout}
          aria-label={hideLabels ? aboutLabel : undefined}
        >
          <span className="kv-file__icon">
            <img src={aboutSrc} alt="" draggable={false} />
          </span>
          <span className="kv-file__label">{hideLabels ? null : aboutLabel}</span>
        </button>
      </div>
    </aside>
  )
}
