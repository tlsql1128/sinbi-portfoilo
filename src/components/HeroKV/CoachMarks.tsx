import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import arrowSrc from '../../assets/images/Arrow.svg'
import { useI18n } from '../../i18n/LanguageProvider'
import './CoachMarks.css'

type SpotId = 'menu' | 'folders' | 'player' | 'dock'
type Direction = 'up' | 'down' | 'left' | 'right'
interface Box {
  x: number
  y: number
  w: number
  h: number
}

interface Spot {
  id: SpotId
  hole: Box
  radius: number
  label: Box
  dir: Direction
}

interface GuideLayout {
  spots: Spot[]
  done: Box
}

const TARGETS: { id: SpotId; selector: string; radius: number; pad: number }[] = [
  { id: 'menu', selector: '.menu-bar', radius: 0, pad: 0 },
  { id: 'player', selector: '.kv-player', radius: 22, pad: 8 },
  { id: 'folders', selector: '.kv-files', radius: 18, pad: 8 },
  { id: 'dock', selector: '.tool-dock', radius: 28, pad: 8 },
]

const FADE_MS = 260

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function visibleEnough(rect: DOMRect) {
  const width = window.innerWidth
  const height = window.innerHeight
  const seenW = Math.min(rect.right, width) - Math.max(rect.left, 0)
  const seenH = Math.min(rect.bottom, height) - Math.max(rect.top, 0)
  return seenW > 28 && seenH > 28 && rect.width > 8 && rect.height > 8
}

function keepInside(box: Box, width: number, height: number) {
  return {
    ...box,
    x: clamp(box.x, 16, Math.max(16, width - box.w - 16)),
    y: clamp(box.y, 16, Math.max(16, height - box.h - 16)),
  }
}

const TIP_GAP = 8
const TEXT_GAP = 12
const ARROW_H = 180
const ARROW_V = 112

function arrowLen(dir: Direction) {
  return dir === 'up' || dir === 'down' ? ARROW_V : ARROW_H
}

function arrowThick(dir: Direction) {
  return (arrowLen(dir) * 15) / 214
}

function calloutSize(text: Box, dir: Direction) {
  const length = arrowLen(dir)
  const thick = arrowThick(dir)
  if (dir === 'left' || dir === 'right') return { w: text.w + TEXT_GAP + length, h: Math.max(text.h, thick) }
  return { w: Math.max(text.w, thick), h: text.h + TEXT_GAP + length }
}

function buildLayout(
  holes: { id: SpotId; hole: Box; radius: number }[],
  sizes: Record<SpotId, Box>,
  width: number,
  height: number,
  obstacles: Box[] = [],
  doneSize: { w: number; h: number } = { w: 112, h: 42 },
): GuideLayout {
  const byId = Object.fromEntries(holes.map((item) => [item.id, item])) as Partial<
    Record<SpotId, { id: SpotId; hole: Box; radius: number }>
  >
  const dockHole = byId.dock?.hole
  const dockTop = dockHole ? dockHole.y + 8 : height - 130
  const spots: Spot[] = []

  const place = (id: SpotId, label: Box, dir: Direction) => {
    const item = byId[id]
    if (!item) return
    spots.push({ id, hole: item.hole, radius: item.radius, label: keepInside(label, width, height), dir })
  }

  if (byId.menu) {
    const size = calloutSize(sizes.menu, 'up')
    const y = byId.menu.hole.y + byId.menu.hole.h + TIP_GAP
    const leftEdge = obstacles
      .filter((item) => item.y < height * 0.5 && item.x + item.w < width * 0.5)
      .reduce((max, item) => Math.max(max, item.x + item.w), 24)
    const rightEdge = (byId.player?.hole.x ?? width) - 28
    const x = clamp(
      (leftEdge + rightEdge) / 2 - size.w / 2,
      leftEdge + 16,
      Math.max(leftEdge + 16, rightEdge - size.w),
    )
    place('menu', { x, y, ...size }, 'up')
  }
  if (byId.player) {
    const hole = byId.player.hole
    const size = calloutSize(sizes.player, 'right')
    const x = hole.x - TIP_GAP - size.w
    const menuSpot = spots.find((spot) => spot.id === 'menu')
    const menuBottom = menuSpot ? menuSpot.label.y + menuSpot.label.h : hole.y
    const brandTop = obstacles
      .filter((item) => item.w > 280 && item.y > menuBottom)
      .reduce((min, item) => Math.min(min, item.y), hole.y + hole.h)
    const belowMenu = menuBottom + 16
    const aboveBrand = brandTop - size.h - 16
    const y = belowMenu + size.h <= brandTop - 12 ? belowMenu : aboveBrand
    const mid = y + size.h / 2
    if (x >= 16 && mid >= hole.y && mid <= hole.y + hole.h) place('player', { x, y, ...size }, 'right')
    else {
      const below = calloutSize(sizes.player, 'up')
      place('player', { x: Math.max(16, hole.x), y: hole.y + hole.h + TIP_GAP, ...below }, 'up')
    }
  }
  if (byId.folders) {
    const hole = byId.folders.hole
    const size = calloutSize(sizes.folders, 'right')
    const x = hole.x - TIP_GAP - size.w
    const y = hole.y + hole.h * 0.42 - size.h / 2
    if (x >= 16) place('folders', { x, y, ...size }, 'right')
    else {
      const below = calloutSize(sizes.folders, 'up')
      place('folders', { x: 16, y: hole.y + hole.h + TIP_GAP, ...below }, 'up')
    }
  }
  if (dockHole) {
    const size = calloutSize(sizes.dock, 'down')
    const y = dockTop - TIP_GAP - size.h
    const leftEdge = obstacles
      .filter((item) => item.x + item.w < width * 0.45)
      .reduce((max, item) => Math.max(max, item.x + item.w), 16)
    let x = leftEdge + 24
    const minArrow = dockHole.x + 48
    const maxArrow = dockHole.x + dockHole.w - 48
    if (x + size.w / 2 < minArrow) x = minArrow - size.w / 2
    if (x + size.w / 2 > maxArrow) x = maxArrow - size.w / 2
    place('dock', { x, y, ...size }, 'down')
  }

  const dockSpot = spots.find((spot) => spot.id === 'dock')
  const folderSpot = spots.find((spot) => spot.id === 'folders')
  const above = dockSpot ? dockSpot.label.y + sizes.dock.h + 12 : dockTop - doneSize.h - 40
  const below = folderSpot ? folderSpot.label.y - 12 : dockTop - 18
  const doneY = below - above >= doneSize.h ? above + (below - above - doneSize.h) / 2 : dockTop - 18 - doneSize.h
  const done = {
    x: Math.round((width - doneSize.w) / 2),
    y: clamp(doneY, 72, height - doneSize.h - 16),
    w: doneSize.w,
    h: doneSize.h,
  }

  return { spots, done }
}

function GuideArrow({ dir }: { dir: Direction }) {
  const vertical = dir === 'up' || dir === 'down'
  const length = arrowLen(dir)
  const thick = arrowThick(dir)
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
          ...(turn === 0 ? {} : { transform: `translate(-50%, -50%) rotate(${turn}deg)` }),
        }}
      />
    </span>
  )
}

function ringBox(hole: Box, width: number, height: number) {
  const x = clamp(hole.x - 1, 0.5, width - 2)
  const y = clamp(hole.y - 1, 0.5, height - 2)
  const right = clamp(hole.x + hole.w + 1, x + 2, width - 0.5)
  const bottom = clamp(hole.y + hole.h + 1, y + 2, height - 0.5)
  return { x, y, w: right - x, h: bottom - y }
}

export default function CoachMarks({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  const maskId = `coach-mask-${useId().replace(/:/g, '')}`
  const doneRef = useRef<HTMLButtonElement>(null)
  const noteRefs = useRef<Partial<Record<SpotId, HTMLParagraphElement | null>>>({})
  const [layout, setLayout] = useState<GuideLayout | null>(null)
  const [shown, setShown] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const copy: Record<SpotId, string> = {
    menu: t('guideMenu'),
    folders: t('guideFolders'),
    player: t('guidePlayer'),
    dock: t('guideDock'),
  }

  const close = () => {
    if (leaving) return
    setLeaving(true)
    window.setTimeout(onClose, prefersReducedMotion() ? 0 : FADE_MS)
  }

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      close()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [leaving])

  useLayoutEffect(() => {
    const measure = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const holes = TARGETS.flatMap((target) => {
        const node = document.querySelector(target.selector)
        if (!node) return []
        const rect = node.getBoundingClientRect()
        if (!visibleEnough(rect)) return []
        const x = Math.max(0, rect.left - target.pad)
        const y = Math.max(0, rect.top - target.pad)
        const right = Math.min(width, rect.right + target.pad)
        const bottom = Math.min(height, rect.bottom + target.pad)
        return [{ id: target.id, radius: target.radius, hole: { x, y, w: right - x, h: bottom - y } }]
      })
      const sizes = Object.fromEntries(
        holes.map((item) => {
          const node = noteRefs.current[item.id]
          return [item.id, { x: 0, y: 0, w: node?.offsetWidth || 220, h: node?.offsetHeight || 52 }]
        }),
      ) as Record<SpotId, Box>
      const obstacles = ['.kv-calendar', '.kv-weather', '.kv-memo', '.kv-brand'].flatMap((selector) => {
        const node = document.querySelector(selector)
        if (!node) return []
        const rect = node.getBoundingClientRect()
        if (!visibleEnough(rect)) return []
        return [{ x: rect.left, y: rect.top, w: rect.width, h: rect.height }]
      })
      const doneSize = {
        w: doneRef.current?.offsetWidth || 112,
        h: doneRef.current?.offsetHeight || 42,
      }
      const next = buildLayout(holes, sizes, width, height, obstacles, doneSize)
      setLayout((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next))
    }

    measure()
    let alive = true
    document.fonts?.ready.then(() => {
      if (alive) measure()
    })
    const observer = new ResizeObserver(measure)
    TARGETS.forEach((target) => {
      const node = document.querySelector(target.selector)
      if (node) observer.observe(node)
    })
    ;['.kv-calendar', '.kv-weather', '.kv-memo', '.kv-brand'].forEach((selector) => {
      const node = document.querySelector(selector)
      if (node) observer.observe(node)
    })
    Object.values(noteRefs.current).forEach((node) => {
      if (node) observer.observe(node)
    })
    if (doneRef.current) observer.observe(doneRef.current)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      alive = false
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [])

  useEffect(() => {
    if (!layout) return
    const frame = window.requestAnimationFrame(() => setShown(true))
    doneRef.current?.focus()
    return () => window.cancelAnimationFrame(frame)
  }, [layout])

  const width = layout ? window.innerWidth : 0
  const height = layout ? window.innerHeight : 0

  return (
    <div
      className={`coach${shown && !leaving ? ' is-in' : ''}${leaving ? ' is-out' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={t('itemIntro')}
    >
      <svg
        className="coach__shade"
        width={width}
        height={height}
        viewBox={width > 0 ? `0 0 ${width} ${height}` : undefined}
        aria-hidden="true"
      >
        <defs>
          <mask id={maskId}>
            <rect width={width} height={height} fill="white" />
            {layout?.spots.map((spot) => (
              <rect
                key={spot.id}
                x={spot.hole.x}
                y={spot.hole.y}
                width={spot.hole.w}
                height={spot.hole.h}
                rx={spot.radius}
                fill="black"
              />
            ))}
          </mask>
        </defs>
        <rect width={width} height={height} fill="rgba(0, 0, 0, 0.68)" mask={`url(#${maskId})`} />
        {layout?.spots.map((spot) => {
          const ring = ringBox(spot.hole, width, height)
          return (
            <g key={spot.id}>
              <rect
                className="coach__ring"
                x={ring.x}
                y={ring.y}
                width={ring.w}
                height={ring.h}
                rx={spot.radius}
              />
            </g>
          )
        })}
      </svg>

      {(Object.keys(copy) as SpotId[]).map((id) => {
        const spot = layout?.spots.find((item) => item.id === id)
        const dir = spot?.dir ?? (id === 'menu' ? 'up' : id === 'dock' ? 'down' : 'right')
        const arrowFirst = dir === 'up' || dir === 'left'
        const note = (
          <p
            ref={(node) => {
              noteRefs.current[id] = node
            }}
            className="coach__note"
          >
            {copy[id].split('\n').map((line) => (
              <span key={line} className="coach__line">
                {line}
              </span>
            ))}
          </p>
        )
        return (
          <div
            key={id}
            className={`coach__callout coach__callout--${dir}`}
            style={
              spot
                ? { left: spot.label.x, top: spot.label.y, visibility: 'visible' }
                : { left: 16, top: 16, visibility: 'hidden' }
            }
          >
            {arrowFirst ? <GuideArrow dir={dir} /> : null}
            {note}
            {arrowFirst ? null : <GuideArrow dir={dir} />}
          </div>
        )
      })}

      <button
        ref={doneRef}
        type="button"
        className="coach__done"
        style={layout ? { left: layout.done.x, top: layout.done.y } : undefined}
        onClick={close}
      >
        {t('guideDone')}
      </button>
    </div>
  )
}
