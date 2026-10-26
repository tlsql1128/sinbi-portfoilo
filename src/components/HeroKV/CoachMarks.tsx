import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import arrowSrc from '../../assets/images/ui/Arrow.svg'
import { useI18n } from '../../i18n/LanguageProvider'
import './CoachMarks.css'

type SpotId = 'menu' | 'player' | 'folders' | 'dock'
type Direction = 'up' | 'down' | 'left' | 'right'

interface Box {
  x: number
  y: number
  w: number
  h: number
}

interface StepDef {
  id: SpotId
  selector: string
  radius: number
  dir: Direction
}

interface Hole extends Box {
  id: SpotId
  radius: number
}

interface Callout extends Box {
  dir: Direction
  length: number
}

interface GuideLayout {
  stepId: SpotId
  hole: Hole
  callout: Callout
  navTop: number
  steps: SpotId[]
  width: number
  height: number
}

const STEPS: StepDef[] = [
  { id: 'menu', selector: '.menu-bar', radius: 0, dir: 'up' },
  { id: 'player', selector: '.kv-player', radius: 22, dir: 'right' },
  { id: 'folders', selector: '.kv-files', radius: 18, dir: 'right' },
  { id: 'dock', selector: '.tool-dock', radius: 28, dir: 'down' },
]

const FADE_MS = 260
const TEXT_GAP = 10
const TIP_GAP = 12
const ARROW_H = 100
const ARROW_V = 72
const MARGIN = 16

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function arrowThick(length: number) {
  return (length * 15) / 66
}

function visibleEnough(rect: DOMRect) {
  const width = window.innerWidth
  const height = window.innerHeight
  const seenW = Math.min(rect.right, width) - Math.max(rect.left, 0)
  const seenH = Math.min(rect.bottom, height) - Math.max(rect.top, 0)
  return seenW > 28 && seenH > 28 && rect.width > 8 && rect.height > 8
}

function overlaps(a: Box, b: Box, gap = 0) {
  return a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y
}

function keepInside(box: Box, width: number, height: number) {
  return {
    ...box,
    x: clamp(box.x, MARGIN, Math.max(MARGIN, width - box.w - MARGIN)),
    y: clamp(box.y, MARGIN, Math.max(MARGIN, height - box.h - MARGIN)),
  }
}

function calloutSize(text: Box, dir: Direction, length: number) {
  const thick = arrowThick(length)
  if (dir === 'left' || dir === 'right') {
    return { w: text.w + TEXT_GAP + length, h: Math.max(text.h, thick) }
  }
  return { w: Math.max(text.w, thick), h: text.h + TEXT_GAP + length }
}

function readHole(step: StepDef, width: number, height: number): Hole | null {
  const node = document.querySelector(step.selector)
  if (!node) return null
  const rect = node.getBoundingClientRect()
  if (!visibleEnough(rect)) return null
  const x = Math.max(0, Math.floor(rect.left))
  const y = Math.max(0, Math.floor(rect.top))
  const right = Math.min(width, Math.ceil(rect.right))
  const bottom = Math.min(height, Math.ceil(rect.bottom))
  const computed = parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0
  const radius = step.radius === 0 ? 0 : Math.max(computed, step.radius)
  return { id: step.id, x, y, w: Math.max(2, right - x), h: Math.max(2, bottom - y), radius }
}

function readAnchor(selector: string): Box | null {
  const node = document.querySelector(selector)
  if (!node) return null
  const rect = node.getBoundingClientRect()
  if (!visibleEnough(rect)) return null
  return {
    x: Math.round(rect.left),
    y: Math.round(rect.top),
    w: Math.round(rect.width),
    h: Math.round(rect.height),
  }
}

function placeCallout(
  step: StepDef,
  hole: Hole,
  text: Box,
  width: number,
  height: number,
  blocks: Box[],
): Callout {
  const vertical = step.dir === 'up' || step.dir === 'down'
  const room = vertical
    ? height
    : step.dir === 'right'
      ? hole.x - MARGIN - text.w - TEXT_GAP - TIP_GAP
      : width - (hole.x + hole.w) - MARGIN - text.w - TEXT_GAP - TIP_GAP
  let length = vertical ? ARROW_V : clamp(Math.round(room), 64, ARROW_H)
  let size = calloutSize(text, step.dir, length)
  let x = 0
  let y = 0

  if (step.dir === 'up') {
    // STEP 01: left under the menu; may overlap the dimmed calendar. Same arrow length as other steps.
    const calendar = readAnchor('.kv-calendar') ?? readAnchor('.kv-widget-stack')
    length = ARROW_V
    size = calloutSize(text, step.dir, length)
    y = hole.y + hole.h + TIP_GAP
    x = calendar
      ? clamp(calendar.x, MARGIN, Math.max(MARGIN, width - size.w - MARGIN))
      : MARGIN + 24
  } else if (step.dir === 'down') {
    x = hole.x + hole.w / 2 - size.w / 2 - 20
    y = hole.y - TIP_GAP - size.h
  } else if (step.dir === 'right') {
    x = hole.x - TIP_GAP - size.w
    y = hole.y + hole.h / 2 - size.h / 2
  } else {
    x = hole.x + hole.w + TIP_GAP
    y = hole.y + hole.h / 2 - size.h / 2
  }

  let box: Box = keepInside({ x, y, ...size }, width, height)
  if (overlaps(box, hole, 4)) {
    if (step.dir === 'right') box = { ...box, x: hole.x - TIP_GAP - size.w }
    if (step.dir === 'left') box = { ...box, x: hole.x + hole.w + TIP_GAP }
    if (step.dir === 'up') box = { ...box, y: hole.y + hole.h + TIP_GAP }
    if (step.dir === 'down') box = { ...box, y: hole.y - TIP_GAP - size.h }
    box = keepInside(box, width, height)
  }

  for (const block of blocks) {
    if (!overlaps(box, block, 12)) continue
    if (step.dir === 'up') {
      // Keep STEP 01 in the left / above-calendar band; only nudge horizontally.
      const left = block.x - 12 - box.w
      const right = block.x + block.w + 12
      if (right + box.w <= width - MARGIN) box = { ...box, x: right }
      else if (left >= MARGIN) box = { ...box, x: left }
      box = keepInside(box, width, height)
      continue
    }
    const above = block.y - 12 - box.h
    const below = block.y + block.h + 12
    const left = block.x - 12 - box.w
    if (step.dir === 'right' && left >= MARGIN) box = { ...box, x: left }
    else if (above >= MARGIN) box = { ...box, y: above }
    else box = { ...box, y: below }
    box = keepInside(box, width, height)
  }

  if (step.dir === 'down') {
    const minX = hole.x + 28 - box.w / 2
    const maxX = hole.x + hole.w - 28 - box.w / 2
    box = { ...box, x: clamp(box.x, Math.min(minX, maxX), Math.max(minX, maxX)) }
    box = keepInside(box, width, height)
  }

  return { ...box, dir: step.dir, length }
}

function GuideArrow({ dir, length }: { dir: Direction; length: number }) {
  const vertical = dir === 'up' || dir === 'down'
  const thick = arrowThick(length)
  const turn = dir === 'up' ? -90 : dir === 'down' ? 90 : dir === 'left' ? 180 : 0
  return (
    <span
      className={`coach__arrow-slot coach__arrow-slot--${dir}`}
      style={{ width: vertical ? thick : length, height: vertical ? length : thick }}
    >
      <img
        src={arrowSrc}
        alt=""
        className="coach__arrow"
        draggable={false}
        style={{
          width: length,
          height: thick,
          transform: turn === 0 ? undefined : `translate(-50%, -50%) rotate(${turn}deg)`,
        }}
      />
    </span>
  )
}

export default function CoachMarks({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  const labelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const noteRef = useRef<HTMLParagraphElement>(null)
  const calloutRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLDivElement>(null)
  const primaryRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<() => void>(() => {})
  const [stepId, setStepId] = useState<SpotId>('menu')
  const [layout, setLayout] = useState<GuideLayout | null>(null)
  const [shown, setShown] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [motion, setMotion] = useState(false)
  const copy: Record<SpotId, string> = {
    menu: t('guideMenu'),
    player: t('guidePlayer'),
    folders: t('guideFolders'),
    dock: t('guideDock'),
  }
  const lines = copy[stepId].split('\n')

  const close = () => {
    if (leaving) return
    setLeaving(true)
    window.setTimeout(onClose, prefersReducedMotion() ? 0 : FADE_MS)
  }
  closeRef.current = close

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      closeRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  useLayoutEffect(() => {
    const measure = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const holes = STEPS.flatMap((step) => {
        const hole = readHole(step, width, height)
        return hole ? [hole] : []
      })
      if (holes.length === 0) return
      const steps = holes.map((hole) => hole.id)
      const currentId = steps.includes(stepId) ? stepId : steps[0]
      if (currentId !== stepId) {
        setStepId(currentId)
        return
      }
      const step = STEPS.find((item) => item.id === currentId) ?? STEPS[0]
      const hole = holes.find((item) => item.id === currentId)
      const note = noteRef.current
      if (!hole || !note) return
      const text = { x: 0, y: 0, w: note.offsetWidth || 240, h: note.offsetHeight || 42 }
      const navH = navRef.current?.offsetHeight || 52
      const navW = navRef.current?.offsetWidth || 280
      const dock = holes.find((item) => item.id === 'dock')
      const reserve = TIP_GAP + 46 + TEXT_GAP + ARROW_V + 22
      const navTop = clamp(
        (dock ? dock.y - Math.max(150, reserve) - navH : height - navH - 28) - 60,
        64,
        Math.max(64, height - navH - MARGIN),
      )
      const navBox = { x: (width - navW) / 2, y: navTop, w: navW, h: navH }
      const callout = placeCallout(step, hole, text, width, height, [navBox])
      const next: GuideLayout = { stepId: currentId, hole, callout, navTop, steps, width, height }
      setLayout((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next))
    }

    measure()
    let alive = true
    document.fonts?.ready.then(() => {
      if (alive) measure()
    })
    const observer = new ResizeObserver(measure)
    STEPS.forEach((step) => {
      const node = document.querySelector(step.selector)
      if (node) observer.observe(node)
    })
    ;['.kv-calendar', '.kv-widget-stack'].forEach((selector) => {
      const node = document.querySelector(selector)
      if (node) observer.observe(node)
    })
    if (noteRef.current) observer.observe(noteRef.current)
    if (navRef.current) observer.observe(navRef.current)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      alive = false
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [stepId, copy.menu, copy.player, copy.folders, copy.dock])

  useEffect(() => {
    if (!layout) return
    const frame = window.requestAnimationFrame(() => {
      setShown(true)
      setMotion(true)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [layout])

  useEffect(() => {
    primaryRef.current?.focus()
  }, [stepId])

  const synced = layout?.stepId === stepId ? layout : null
  const steps = synced?.steps ?? layout?.steps ?? STEPS.map((step) => step.id)
  const index = Math.max(0, steps.indexOf(stepId))
  const last = index >= steps.length - 1
  const callout = synced?.callout ?? null
  const arrowFirst = callout ? callout.dir === 'up' || callout.dir === 'left' : false
  const go = (nextIndex: number) => {
    const next = steps[nextIndex]
    if (next) setStepId(next)
  }

  // Step 4 only: empty-area click dismisses via the same close path as the check button.
  useEffect(() => {
    if (!last || leaving) return
    const root = rootRef.current
    if (!root) return

    const isGuideChrome = (target: EventTarget | null) => {
      if (!(target instanceof Node)) return false
      if (navRef.current?.contains(target)) return true
      if (calloutRef.current?.contains(target)) return true
      return false
    }

    const onPointerDown = (event: PointerEvent) => {
      if (isGuideChrome(event.target)) return
      event.preventDefault()
      event.stopPropagation()
      closeRef.current()
    }

    root.addEventListener('pointerdown', onPointerDown)
    return () => root.removeEventListener('pointerdown', onPointerDown)
  }, [last, leaving])

  const note = (
    <p ref={noteRef} id={labelId} className={`coach__note coach__note--${callout?.dir ?? STEPS.find((step) => step.id === stepId)?.dir ?? 'up'}`}>
      {lines.map((line) => (
        <span key={line} className="coach__line">
          {line}
        </span>
      ))}
    </p>
  )
  const arrow = callout ? <GuideArrow dir={callout.dir} length={callout.length} /> : null

  return (
    <div
      ref={rootRef}
      className={`coach${shown && !leaving ? ' is-in' : ''}${leaving ? ' is-out' : ''}${motion ? ' is-ready' : ''}${last ? ' is-final-step' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelId}
    >
      {layout ? (
        <svg
          className="coach__shade"
          width={layout.width}
          height={layout.height}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          aria-hidden="true"
        >
          <defs>
            <mask id={labelId.replace(/:/g, '') + '-mask'}>
              <rect width={layout.width} height={layout.height} fill="white" />
              <rect
                className="coach__hole"
                x={layout.hole.x}
                y={layout.hole.y}
                width={layout.hole.w}
                height={layout.hole.h}
                rx={layout.hole.radius}
                fill="black"
              />
            </mask>
          </defs>
          <rect
            width={layout.width}
            height={layout.height}
            fill="rgba(0, 0, 0, 0.86)"
            mask={`url(#${labelId.replace(/:/g, '')}-mask)`}
          />
          <rect
            className="coach__ring"
            x={layout.hole.x + 0.5}
            y={layout.hole.y + 0.5}
            width={Math.max(0, layout.hole.w - 1)}
            height={Math.max(0, layout.hole.h - 1)}
            rx={layout.hole.radius}
          />
        </svg>
      ) : null}

      <div
        key={stepId}
        ref={calloutRef}
        className={`coach__callout coach__callout--${callout?.dir ?? 'up'}${last ? ' is-final' : ''}`}
        style={
          callout
            ? { left: callout.x, top: callout.y, visibility: 'visible' }
            : { left: 0, top: 0, visibility: 'hidden' }
        }
      >
        {arrowFirst ? arrow : null}
        {note}
        {arrowFirst ? null : arrow}
      </div>

      <div ref={navRef} className="coach__nav" style={{ top: layout?.navTop ?? -999 }}>
        <button
          type="button"
          className="coach__btn coach__btn--prev"
          aria-label="이전 단계"
          disabled={index <= 0}
          onClick={() => go(index - 1)}
        >
          <span aria-hidden="true">←</span>
        </button>
        <span className="coach__count">
          {String(index + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}
        </span>
        <button
          ref={primaryRef}
          type="button"
          className="coach__btn coach__btn--next"
          aria-label={last ? '가이드 완료' : '다음 단계'}
          onClick={last ? close : () => go(index + 1)}
        >
          <span aria-hidden="true">{last ? '✓' : '→'}</span>
        </button>
      </div>

    </div>
  )
}
