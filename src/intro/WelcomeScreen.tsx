import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DEVICE_MOBILE_MAX } from '../responsive/useDeviceType'
import { welcomeGlyphs } from './welcomeGlyphs'
import './WelcomeScreen.css'

const penStrokes = welcomeGlyphs.letters.flatMap((letter) => letter.strokes)

function writingFrames(path: SVGPathElement, role: string) {
  const length = path.getTotalLength()
  const steps = 32
  const points = Array.from({ length: steps + 1 }, (_, index) => path.getPointAtLength((length * index) / steps))
  const retrace = points.map((point, index) => {
    const limit = Math.max(0, index - 6)
    for (let earlier = 0; earlier < limit; earlier += 1) {
      const other = points[earlier]
      if ((point.x - other.x) ** 2 + (point.y - other.y) ** 2 < 14 * 14) return true
    }
    return false
  })
  const weights = Array.from({ length: steps }, (_, index) => {
    let turn = 0
    if (index > 0 && index < steps - 1) {
      const previous = points[index]
      const current = points[index + 1]
      const next = points[index + 2]
      const ax = current.x - previous.x
      const ay = current.y - previous.y
      const bx = next.x - current.x
      const by = next.y - current.y
      const span = Math.hypot(ax, ay) * Math.hypot(bx, by) || 1
      turn = Math.acos(Math.max(-1, Math.min(1, (ax * bx + ay * by) / span)))
    }
    const place = (index + 0.5) / steps
    const overlapped = retrace[index + 1]
    let weight = overlapped ? 0.2 : 1
    if (!overlapped) weight *= 1 + Math.min(turn, 1.05) * 1.15
    if (!overlapped && place < 0.14) weight *= 1.08 + (0.14 - place) * (role === 'open' ? 4.2 : 2.2)
    if (!overlapped && place > 0.86) {
      const gain = role === 'close' ? 4.4 : role === 'flick' ? 1.4 : 1.8
      weight *= 1.05 + (place - 0.86) * gain
    }
    return weight
  })
  const eased = weights.map((weight, index) => {
    if (retrace[index + 1]) return 0.2
    const previous = weights[Math.max(0, index - 1)]
    const next = weights[Math.min(weights.length - 1, index + 1)]
    return previous * 0.18 + weight * 0.64 + next * 0.18
  })
  const total = eased.reduce((sum, weight) => sum + weight, 0)
  let covered = 0
  const frames = eased.map((weight) => {
    covered += weight
    return {
      strokeDashoffset: 0,
      offset: covered / total,
    }
  })
  frames.forEach((frame, index) => {
    frame.strokeDashoffset = length * (1 - (index + 1) / steps)
  })
  frames[frames.length - 1] = { strokeDashoffset: 0, offset: 1 }
  return { length, frames: [{ strokeDashoffset: length, offset: 0 }, ...frames] }
}

const HOLD_MS = 400
const FADE_MS = 600
/** Mobile: role fades in after handwriting, then brief hold before exit fade. */
const MOBILE_ROLE_FADE_MS = 500
const MOBILE_HOLD_MS = 500
const MOBILE_FADE_MS = 500

const drawEndMs = Math.round(
  welcomeGlyphs.letters.reduce(
    (end, letter) =>
      letter.strokes.reduce((strokeEnd, stroke) => Math.max(strokeEnd, stroke.delay + stroke.duration), end),
    0,
  ) * 1000,
)

function isMobileViewport() {
  return window.matchMedia(`(max-width: ${DEVICE_MOBILE_MAX}px)`).matches
}

interface WelcomeScreenProps {
  onDone: () => void
}

export default function WelcomeScreen({ onDone }: WelcomeScreenProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [mobile] = useState(() => (typeof window !== 'undefined' ? isMobileViewport() : false))

  const holdMs = mobile ? MOBILE_HOLD_MS : HOLD_MS
  const fadeMs = mobile ? MOBILE_FADE_MS : FADE_MS
  const roleFadeMs = mobile ? MOBILE_ROLE_FADE_MS : 0
  const fadeDelayMs = drawEndMs + roleFadeMs + holdMs
  const doneMs = fadeDelayMs + fadeMs

  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const paths = [...svg.querySelectorAll<SVGPathElement>('.welcome-pen')]
    const animations = paths.map((path, index) => {
      const stroke = penStrokes[index]
      const { length, frames } = writingFrames(path, stroke.role)
      path.style.animation = 'none'
      path.style.strokeDasharray = `${length}`
      path.style.strokeDashoffset = `${length}`
      return path.animate(frames, {
        duration: stroke.duration * 1000,
        delay: stroke.delay * 1000,
        easing: 'linear',
        fill: 'forwards',
      })
    })
    return () => {
      for (const animation of animations) animation.cancel()
    }
  }, [])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(onDone, reduce ? holdMs : doneMs)
    return () => window.clearTimeout(timer)
  }, [onDone, doneMs, holdMs])

  return (
    <section
      className={`welcome-screen${mobile ? ' welcome-screen--mobile' : ''}`}
      aria-label="welcome"
    >
      <div
        className="welcome-screen__group"
        style={{
          ['--welcome-fade-delay' as string]: `${fadeDelayMs / 1000}s`,
          ['--welcome-fade' as string]: `${fadeMs / 1000}s`,
          ['--welcome-role-delay' as string]: `${drawEndMs / 1000}s`,
          ['--welcome-role-fade' as string]: `${MOBILE_ROLE_FADE_MS / 1000}s`,
        }}
      >
        {mobile ? (
          <p className="welcome-screen__eyebrow">SINBI&apos;S PORTFOLIO · 2026</p>
        ) : null}

        <svg
          ref={svgRef}
          className="welcome-screen__svg"
          viewBox={welcomeGlyphs.viewBox}
          aria-hidden="true"
        >
          <defs>
            {welcomeGlyphs.letters.map((letter, index) => (
              <mask
                key={index}
                id={`welcome-pen-${index}`}
                maskUnits="userSpaceOnUse"
                maskContentUnits="userSpaceOnUse"
                x={welcomeGlyphs.mask.x}
                y={welcomeGlyphs.mask.y}
                width={welcomeGlyphs.mask.w}
                height={welcomeGlyphs.mask.h}
              >
                {letter.strokes.map((stroke, strokeIndex) => (
                  <path
                    key={strokeIndex}
                    className="welcome-pen"
                    d={stroke.pen}
                    strokeWidth={letter.width}
                    style={{
                      ['--pen-length' as string]: stroke.length,
                      ['--pen-duration' as string]: `${stroke.duration}s`,
                      ['--pen-delay' as string]: `${stroke.delay}s`,
                    }}
                  />
                ))}
              </mask>
            ))}
          </defs>
          {welcomeGlyphs.letters.map((letter, index) => (
            <path key={index} d={letter.outline} fill="#ffffff" mask={`url(#welcome-pen-${index})`} />
          ))}
        </svg>

        {mobile ? (
          <p className="welcome-screen__role">UI/UX DESIGNER · WEB DESIGNER</p>
        ) : null}
      </div>
    </section>
  )
}
