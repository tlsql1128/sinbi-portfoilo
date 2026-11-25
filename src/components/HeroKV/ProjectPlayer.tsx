import { useEffect, useRef, useState } from 'react'
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { projectCategories, type Project } from '../../data/projects'
import type { WallpaperId } from './wallpaper'
import './ProjectPlayer.css'

export const PROJECT_DURATION = 4000

interface ProjectPlayerProps {
  projects: Project[]
  onOpenProject: (id: string) => void
  wallpaperId: WallpaperId
  /** Tablet: always use Wave-style full player. PC omits (theme-based mini). */
  forceFull?: boolean
}

function kindLabel(category: Project['category']) {
  return projectCategories.find((item) => item.id === category)?.meta ?? ''
}

function formatTime(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

function isMiniPlayer(id: WallpaperId) {
  return id === 'classic' || id === 'flower'
}

export default function ProjectPlayer({
  projects,
  onOpenProject,
  wallpaperId,
  forceFull = false,
}: ProjectPlayerProps) {
  const mini = forceFull ? false : isMiniPlayer(wallpaperId)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches && projects.length > 1,
  )
  const playingRef = useRef(playing)
  const indexRef = useRef(index)
  const elapsedRef = useRef(0)
  const startRef = useRef<number | null>(null)
  const fillRef = useRef<HTMLSpanElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const elapsedLabelRef = useRef<HTMLSpanElement>(null)
  const shownSecondRef = useRef(-1)

  playingRef.current = playing
  indexRef.current = index

  const project = projects[index]
  const count = `${String(index + 1).padStart(2, '0')} / ${String(projects.length).padStart(2, '0')}`

  const paint = (elapsed: number) => {
    const clamped = Math.min(PROJECT_DURATION, Math.max(0, elapsed))
    const ratio = clamped / PROJECT_DURATION
    fillRef.current?.style.setProperty('transform', `scaleX(${ratio})`)
    trackRef.current?.setAttribute('aria-valuenow', String(Math.round(ratio * 100)))
    const second = Math.round(clamped / 1000)
    if (second !== shownSecondRef.current) {
      shownSecondRef.current = second
      if (elapsedLabelRef.current) elapsedLabelRef.current.textContent = formatTime(clamped)
    }
  }

  const resetClock = () => {
    elapsedRef.current = 0
    startRef.current = null
    shownSecondRef.current = -1
    paint(0)
  }

  useEffect(() => {
    if (!playing || projects.length < 2) return

    let frame = 0
    const tick = (now: number) => {
      if (!playingRef.current) return
      if (startRef.current == null) startRef.current = now
      const elapsed = elapsedRef.current + (now - startRef.current)
      if (elapsed < PROJECT_DURATION) {
        paint(elapsed)
        frame = window.requestAnimationFrame(tick)
        return
      }

      const next = (indexRef.current + 1) % projects.length
      elapsedRef.current = 0
      startRef.current = now
      shownSecondRef.current = -1
      paint(0)
      if (next === indexRef.current) {
        frame = window.requestAnimationFrame(tick)
        return
      }
      setIndex(next)
    }

    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [playing, index, projects.length])

  const pause = () => {
    if (startRef.current != null) {
      elapsedRef.current += performance.now() - startRef.current
      startRef.current = null
    }
    paint(elapsedRef.current)
    setPlaying(false)
  }

  const play = () => {
    if (projects.length < 2) return
    if (elapsedRef.current >= PROJECT_DURATION) resetClock()
    startRef.current = null
    setPlaying(true)
  }

  const go = (direction: -1 | 1) => {
    if (projects.length < 2) return
    resetClock()
    setIndex((current) => (current + direction + projects.length) % projects.length)
  }

  if (!project) return null
  const art = project.image ?? project.heroMockup ?? ''

  const progressTrack = (
    <div
      ref={trackRef}
      className="kv-player__track"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      aria-label="다음 프로젝트까지 진행"
    >
      <span ref={fillRef} className="kv-player__fill" />
    </div>
  )

  return (
    <div className={`kv-snapshot-wrap${mini ? ' kv-snapshot-wrap--mini' : ''}`}>
      <section
        className={`kv-player${mini ? ' kv-player--mini' : ''}${playing ? ' is-playing' : ''}`}
        aria-label="프로젝트 미리보기"
      >
        {mini ? (
          <>
            <button
              type="button"
              className="kv-player__mini-art"
              key={project.id}
              onClick={() => onOpenProject(project.id)}
              aria-label={`${project.name} 프로젝트 열기`}
            >
              {art ? <img src={art} alt="" draggable={false} /> : null}
            </button>

            <div className="kv-player__mini-panel">
              <p className="kv-player__title" key={`${project.id}-title`} title={project.name}>
                {project.name}
              </p>
              <div className="kv-player__mini-actions">
                <div className="kv-player__controls kv-player__controls--mini">
                  <button type="button" aria-label="이전 프로젝트" onClick={() => go(-1)}>
                    <SkipBack size={17} strokeWidth={1.9} />
                  </button>
                  <button
                    type="button"
                    className="kv-player__play"
                    aria-label={playing ? '일시정지' : '재생'}
                    onClick={playing ? pause : play}
                  >
                    {playing ? <Pause size={19} strokeWidth={1.9} /> : <Play size={19} strokeWidth={1.9} />}
                  </button>
                  <button type="button" aria-label="다음 프로젝트" onClick={() => go(1)}>
                    <SkipForward size={17} strokeWidth={1.9} />
                  </button>
                </div>
                {progressTrack}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="kv-player__art" key={project.id}>
              <button
                type="button"
                className="kv-player__art-btn"
                onClick={() => onOpenProject(project.id)}
                aria-label={`${project.name} 프로젝트 열기`}
              >
                {art ? <img src={art} alt="" draggable={false} /> : null}
              </button>
            </div>

            <div className="kv-player__copy" key={`${project.id}-copy`}>
              <div className="kv-player__titles">
                <p className="kv-player__title">{project.name}</p>
                <p className="kv-player__kind">{kindLabel(project.category)}</p>
              </div>
              <p className="kv-player__count">{count}</p>
            </div>

            {progressTrack}
            <div className="kv-player__times">
              <span ref={elapsedLabelRef}>0:00</span>
              <span>{formatTime(PROJECT_DURATION)}</span>
            </div>

            <div className="kv-player__controls">
              <button type="button" aria-label="이전 프로젝트" onClick={() => go(-1)}>
                <SkipBack size={19} strokeWidth={1.9} />
              </button>
              <button
                type="button"
                className="kv-player__play"
                aria-label={playing ? '일시정지' : '재생'}
                onClick={playing ? pause : play}
              >
                {playing ? <Pause size={23} strokeWidth={1.9} /> : <Play size={23} strokeWidth={1.9} />}
              </button>
              <button type="button" aria-label="다음 프로젝트" onClick={() => go(1)}>
                <SkipForward size={19} strokeWidth={1.9} />
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
