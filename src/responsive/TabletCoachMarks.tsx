import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { markTabletCoachDone } from './tabletCoach'
import '../components/HeroKV/CoachMarks.css'
import './TabletCoachMarks.css'

type StepId = 'projects' | 'about' | 'player' | 'dock' | 'theme'

type Hole = { x: number; y: number; w: number; h: number; r: number }

type Step = {
  id: StepId
  lines: string[]
  selector: string | null
  pad: number
  radiusFallback: number
}

const STEPS: Step[] = [
  {
    id: 'projects',
    lines: ['Projects 앱을 통해 다양한 디자인', '프로젝트와 작업 과정을 확인해 보세요.'],
    selector: '.tablet-home .kv-file--projects.kv-file--app',
    pad: 12,
    radiusFallback: 28,
  },
  {
    id: 'about',
    lines: ['About Me 앱을 통해 디자이너의', '소개와 보유 역량을 확인해 보세요.'],
    selector: '.tablet-home .kv-file--about.kv-file--app',
    pad: 12,
    radiusFallback: 28,
  },
  {
    id: 'player',
    lines: ['프로젝트 플레이어를 통해', '다양한 프로젝트를 탐색해 보세요.'],
    selector: '.tablet-home .kv-snapshot-wrap',
    pad: 8,
    radiusFallback: 22,
  },
  {
    id: 'dock',
    lines: ['디자인 및 개발에 사용하는', '다양한 툴과 바로가기 기능을 확인해 보세요.'],
    selector: '.tablet-home .tool-dock',
    pad: 10,
    radiusFallback: 28,
  },
  {
    id: 'theme',
    lines: ['빈 배경화면을 길게 누른 후 좌우로 밀어', '원하는 테마를 선택해 보세요.'],
    selector: null,
    pad: 0,
    radiusFallback: 0,
  },
]

const FADE_MS = 260
const MARGIN = 16

type TabletCoachMarksProps = {
  onClose: () => void
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function readHole(step: Step, width: number, height: number): Hole | null {
  if (!step.selector) return null
  const node = document.querySelector(step.selector)
  if (!node) return null
  const rect = node.getBoundingClientRect()
  if (rect.width < 8 || rect.height < 8) return null

  const pad = step.pad
  const x = clamp(Math.floor(rect.left - pad), 0, width)
  const y = clamp(Math.floor(rect.top - pad), 0, height)
  const right = clamp(Math.ceil(rect.right + pad), 0, width)
  const bottom = clamp(Math.ceil(rect.bottom + pad), 0, height)
  const w = Math.max(2, right - x)
  const h = Math.max(2, bottom - y)
  const computed = parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0
  const isApp = step.id === 'projects' || step.id === 'about'
  /* iOS-like squircle hole for home apps (~24–30px) */
  const r = isApp
    ? clamp(Math.round(Math.min(w, h) * 0.22), 24, 30)
    : Math.max(computed || 0, step.radiusFallback) + Math.min(pad, 8)

  return { x, y, w, h, r }
}

export default function TabletCoachMarks({ onClose }: TabletCoachMarksProps) {
  const labelId = useId()
  const maskId = `${labelId.replace(/:/g, '')}-mask`
  const noteRef = useRef<HTMLParagraphElement>(null)
  const navRef = useRef<HTMLDivElement>(null)
  const primaryRef = useRef<HTMLButtonElement>(null)
  const [index, setIndex] = useState(0)
  const [hole, setHole] = useState<Hole | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [shown, setShown] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [ready, setReady] = useState(false)
  const [calloutTop, setCalloutTop] = useState(120)
  const [navTop, setNavTop] = useState(200)

  const step = STEPS[index]
  const last = index === STEPS.length - 1
  const isThemeStep = step.id === 'theme'

  const finish = () => {
    if (leaving) return
    markTabletCoachDone()
    setLeaving(true)
    window.setTimeout(onClose, prefersReducedMotion() ? 0 : FADE_MS)
  }

  useEffect(() => {
    const reduce = prefersReducedMotion()
    const timer = window.setTimeout(() => setShown(true), reduce ? 0 : 40)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    primaryRef.current?.focus()
  }, [index])

  useEffect(() => {
    const home = document.querySelector('.tablet-home')
    const themeOn = isThemeStep && shown && !leaving
    const dockOn = step.id === 'dock' && shown && !leaving
    home?.classList.toggle('is-coach-theme-step', themeOn)
    home?.classList.toggle('is-coach-dock-step', dockOn)
    return () => {
      home?.classList.remove('is-coach-theme-step')
      home?.classList.remove('is-coach-dock-step')
    }
  }, [isThemeStep, step.id, shown, leaving])

  useLayoutEffect(() => {
    let attempts = 0
    let raf = 0

    const placeChrome = (nextHole: Hole | null, height: number) => {
      const noteH = noteRef.current?.offsetHeight ?? 56
      const navH = navRef.current?.offsetHeight ?? 56

      if (step.id === 'theme') {
        setReady(true)
        return
      }

      if (!nextHole) {
        setReady(attempts > 12)
        return
      }

      const gap = 20
      let calloutY: number
      if (step.id === 'dock') {
        calloutY = Math.max(MARGIN + 48, nextHole.y - noteH - gap)
      } else {
        const above = nextHole.y - noteH - gap
        const below = nextHole.y + nextHole.h + gap
        calloutY = above >= MARGIN + 40 ? above : Math.min(below, height - noteH - navH - 80)
      }

      calloutY = clamp(calloutY, MARGIN + 36, height - noteH - navH - 72)
      setCalloutTop(calloutY)

      const preferredNav = calloutY - navH - 12
      const dockSafe = step.id === 'dock' ? nextHole.y - navH - 12 : height - navH - 24
      setNavTop(clamp(Math.min(preferredNav, dockSafe), MARGIN + 8, height - navH - 16))
      setReady(true)
    }

    const measure = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      setSize({ w: width, h: height })
      const nextHole = step.selector ? readHole(step, width, height) : null
      setHole(nextHole)
      placeChrome(nextHole, height)

      if (step.selector && !nextHole && attempts < 24) {
        attempts += 1
        raf = window.requestAnimationFrame(measure)
      }
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(document.documentElement)
    if (noteRef.current) observer.observe(noteRef.current)
    if (navRef.current) observer.observe(navRef.current)
    const target = step.selector ? document.querySelector(step.selector) : null
    if (target) observer.observe(target)

    window.addEventListener('resize', measure)
    window.addEventListener('orientationchange', measure)
    window.visualViewport?.addEventListener('resize', measure)

    return () => {
      window.cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('orientationchange', measure)
      window.visualViewport?.removeEventListener('resize', measure)
    }
  }, [step])

  const navControls = (
    <>
      <button type="button" className="tablet-coach__skip" onClick={finish}>
        건너뛰기
      </button>
      <div className="tablet-coach__nav-row">
        <button
          type="button"
          className="coach__btn coach__btn--prev"
          aria-label="이전 단계"
          disabled={index <= 0}
          onClick={() => setIndex((value) => Math.max(0, value - 1))}
        >
          <span aria-hidden="true">←</span>
        </button>
        <span className="coach__count">
          {String(index + 1).padStart(2, '0')} / {String(STEPS.length).padStart(2, '0')}
        </span>
        <button
          ref={primaryRef}
          type="button"
          className="coach__btn coach__btn--next"
          aria-label={last ? '완료' : '다음 단계'}
          onClick={() => {
            if (last) finish()
            else setIndex((value) => value + 1)
          }}
        >
          <span aria-hidden="true">{last ? '✓' : '→'}</span>
        </button>
      </div>
    </>
  )

  const note = (
    <p ref={noteRef} id={labelId} className="coach__note coach__note--up">
      {step.lines.map((line) => (
        <span key={line} className="coach__line">
          {line}
        </span>
      ))}
    </p>
  )

  return (
    <div
      className={`coach tablet-coach${shown && !leaving ? ' is-in' : ''}${leaving ? ' is-out' : ''}${ready ? ' is-ready' : ''}${last ? ' is-final-step' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelId}
    >
      {isThemeStep ? (
        <div className="tablet-coach__dim" aria-hidden="true" />
      ) : step.id === 'dock' ? (
        /* Dock uses live element + box-shadow dim (SVG hole hides backdrop-filter icons). */
        null
      ) : hole && size.w > 0 ? (
        <svg
          className="coach__shade"
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
          aria-hidden="true"
        >
          <defs>
            <mask id={maskId}>
              <rect width={size.w} height={size.h} fill="white" />
              <rect
                className="coach__hole"
                x={hole.x}
                y={hole.y}
                width={hole.w}
                height={hole.h}
                rx={hole.r}
                ry={hole.r}
                fill="black"
              />
            </mask>
          </defs>
          <rect
            width={size.w}
            height={size.h}
            fill="rgba(0, 0, 0, 0.86)"
            mask={`url(#${maskId})`}
          />
          <rect
            className="coach__ring"
            x={hole.x + 0.5}
            y={hole.y + 0.5}
            width={Math.max(0, hole.w - 1)}
            height={Math.max(0, hole.h - 1)}
            rx={Math.max(0, hole.r - 0.5)}
            ry={Math.max(0, hole.r - 0.5)}
          />
        </svg>
      ) : null}

      {isThemeStep ? (
        <div className="tablet-coach__final" key={step.id}>
          <div className="tablet-coach__swipe-hint" aria-hidden="true">
            <span className="tablet-coach__swipe-chevron">‹</span>
            <span className="tablet-coach__swipe-dot" />
            <span className="tablet-coach__swipe-chevron">›</span>
          </div>
          <div className="coach__callout coach__callout--up is-final tablet-coach__final-copy">
            {note}
          </div>
          <div ref={navRef} className="coach__nav tablet-coach__nav tablet-coach__final-nav">
            {navControls}
          </div>
        </div>
      ) : (
        <>
          <div
            key={step.id}
            className="coach__callout coach__callout--up"
            style={{
              left: '50%',
              top: calloutTop,
              transform: 'translateX(-50%)',
              width: 'min(360px, calc(100vw - 56px))',
              justifyContent: 'center',
            }}
          >
            {note}
          </div>
          <div ref={navRef} className="coach__nav tablet-coach__nav" style={{ top: navTop }}>
            {navControls}
          </div>
        </>
      )}
    </div>
  )
}
