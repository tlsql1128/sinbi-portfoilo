import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { markMobileCoachDone } from './mobileTheme'
import '../components/HeroKV/CoachMarks.css'
import './MobileCoachMarks.css'

type StepId = 'phone' | 'about' | 'projects' | 'gallery' | 'theme'

type Hole = { x: number; y: number; w: number; h: number; r: number }

type Step = {
  id: StepId
  title?: string
  lines: string[]
  selector: string | null
}

const STEPS: Step[] = [
  {
    id: 'phone',
    lines: ['전화 아이콘을 눌러 연락처를', '확인할 수 있어요.'],
    selector: '.ios-dock [data-dock="phone"]',
  },
  {
    id: 'about',
    lines: ['저의 소개와 보유 기술,', '경험을 확인해 보세요.'],
    selector: '.ios-dock [data-dock="about"]',
  },
  {
    id: 'projects',
    lines: ['직접 디자인하고 구현한', '프로젝트를 살펴보세요.'],
    selector: '.ios-dock [data-dock="projects"]',
  },
  {
    id: 'gallery',
    lines: ['프로젝트의 다양한 이미지와', '작업물을 모아두었어요.'],
    selector: '.ios-dock [data-dock="gallery"]',
  },
  {
    id: 'theme',
    title: '배경 테마 변경',
    lines: ['빈 배경을 길게 누른 뒤 좌우로 밀면', '원하는 배경 테마로 변경할 수 있어요.'],
    selector: null,
  },
]

const FADE_MS = 260

type MobileCoachMarksProps = {
  onClose: () => void
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

const DOCK_HOLE_PAD = 10
const DOCK_HOLE_RADIUS = 30

function readDockHole(selector: string): Hole | null {
  const node = document.querySelector(selector)
  if (!node) return null
  const rect = node.getBoundingClientRect()
  const size = Math.max(rect.width, rect.height) + DOCK_HOLE_PAD * 2
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  return {
    x: Math.max(0, cx - size / 2),
    y: Math.max(0, cy - size / 2),
    w: size,
    h: size,
    r: DOCK_HOLE_RADIUS,
  }
}

export default function MobileCoachMarks({ onClose }: MobileCoachMarksProps) {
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
    markMobileCoachDone()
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
    const layer = document.querySelector('.mobile-theme-layer')
    const home = document.querySelector('.mobile-home')
    const on = isThemeStep && shown && !leaving
    layer?.classList.toggle('is-coach-swipe', on)
    home?.classList.toggle('is-coach-theme-step', on)
    return () => {
      layer?.classList.remove('is-coach-swipe')
      home?.classList.remove('is-coach-theme-step')
    }
  }, [isThemeStep, shown, leaving])

  useLayoutEffect(() => {
    const measure = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      setSize({ w: width, h: height })
      const nextHole = step.selector ? readDockHole(step.selector) : null
      setHole(nextHole)

      if (step.id === 'theme') {
        setReady(true)
        return
      }

      const noteH = noteRef.current?.offsetHeight ?? 48
      const navH = navRef.current?.offsetHeight ?? 52
      const dockTop = nextHole ? nextHole.y : height
      const above = Math.max(64, dockTop - noteH - 28)
      setCalloutTop(above)
      setNavTop(Math.max(56, Math.min(above - navH - 14, height - navH - 100)))
      setReady(true)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(document.documentElement)
    if (noteRef.current) observer.observe(noteRef.current)
    if (navRef.current) observer.observe(navRef.current)
    window.addEventListener('resize', measure)
    window.visualViewport?.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.visualViewport?.removeEventListener('resize', measure)
    }
  }, [step])

  const navControls = (
    <>
      <button type="button" className="mobile-coach__skip" onClick={finish}>
        건너뛰기
      </button>
      <div className="mobile-coach__nav-row">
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
      {step.title ? <span className="coach__line mobile-coach__title">{step.title}</span> : null}
      {step.lines.map((line) => (
        <span key={line} className="coach__line">
          {line}
        </span>
      ))}
    </p>
  )

  return (
    <div
      className={`coach mobile-coach${shown && !leaving ? ' is-in' : ''}${leaving ? ' is-out' : ''}${ready ? ' is-ready' : ''}${last ? ' is-final-step' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelId}
    >
      {isThemeStep ? (
        <div className="mobile-coach__dim" aria-hidden="true" />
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
        <div className="mobile-coach__final" key={step.id}>
          <div className="mobile-coach__swipe-hint" aria-hidden="true">
            <span className="mobile-coach__swipe-chevron">‹</span>
            <span className="mobile-coach__swipe-dot" />
            <span className="mobile-coach__swipe-chevron">›</span>
          </div>
          <div className="coach__callout coach__callout--up is-final mobile-coach__final-copy">
            {note}
          </div>
          <div ref={navRef} className="coach__nav mobile-coach__nav mobile-coach__final-nav">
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
              width: 'min(300px, calc(100vw - 48px))',
              justifyContent: 'center',
            }}
          >
            {note}
          </div>
          <div ref={navRef} className="coach__nav mobile-coach__nav" style={{ top: navTop }}>
            {navControls}
          </div>
        </>
      )}
    </div>
  )
}
