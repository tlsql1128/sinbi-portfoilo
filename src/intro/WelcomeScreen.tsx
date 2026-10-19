import { useEffect } from 'react'
import { welcomeGlyphs } from './welcomeGlyphs'
import './WelcomeScreen.css'

const WRITE_MS = 3400
const REDUCED_MS = 900

interface WelcomeScreenProps {
  onDone: () => void
}

export default function WelcomeScreen({ onDone }: WelcomeScreenProps) {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(onDone, reduce ? REDUCED_MS : WRITE_MS)
    return () => window.clearTimeout(timer)
  }, [onDone])

  return (
    <section className="welcome-screen" aria-label="welcome">
      <svg className="welcome-screen__svg" viewBox={welcomeGlyphs.viewBox} aria-hidden="true">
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
              <path
                className="welcome-pen"
                d={letter.pen}
                strokeWidth={letter.width}
                style={{
                  ['--pen-length' as string]: letter.length,
                  ['--pen-duration' as string]: `${letter.duration}s`,
                  ['--pen-delay' as string]: `${letter.delay}s`,
                }}
              />
            </mask>
          ))}
        </defs>
        {welcomeGlyphs.letters.map((letter, index) => (
          <path key={index} d={letter.outline} fill="#ffffff" mask={`url(#welcome-pen-${index})`} />
        ))}
      </svg>
    </section>
  )
}
