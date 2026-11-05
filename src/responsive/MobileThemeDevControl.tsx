import { useEffect, useRef, useState } from 'react'
import { MOBILE_THEME_LABELS, type MobileThemeId } from './mobileTheme'

type MobileThemeDevControlProps = {
  themeId: MobileThemeId
  onPrev: () => void
  onNext: () => void
  onReplayCoach: () => void
}

/** DEV-only floating theme control for desktop mobile preview. */
export default function MobileThemeDevControl({
  themeId,
  onPrev,
  onNext,
  onReplayCoach,
}: MobileThemeDevControlProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ ox: number; oy: number; x: number; y: number } | null>(null)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const onResize = () => {
      setPos((current) => {
        if (!current) return current
        return {
          x: Math.min(current.x, window.innerWidth - 120),
          y: Math.min(current.y, window.innerHeight - 80),
        }
      })
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  if (!import.meta.env.DEV) return null

  const style = pos
    ? { left: pos.x, top: pos.y, right: 'auto', transform: 'none' }
    : undefined

  return (
    <div
      ref={rootRef}
      className="mobile-theme-dev"
      style={style}
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest('button')) return
        const rect = rootRef.current?.getBoundingClientRect()
        if (!rect) return
        dragRef.current = {
          ox: event.clientX - rect.left,
          oy: event.clientY - rect.top,
          x: rect.left,
          y: rect.top,
        }
        ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        const drag = dragRef.current
        if (!drag) return
        setPos({
          x: Math.max(8, Math.min(window.innerWidth - 128, event.clientX - drag.ox)),
          y: Math.max(8, Math.min(window.innerHeight - 88, event.clientY - drag.oy)),
        })
      }}
      onPointerUp={() => {
        dragRef.current = null
      }}
    >
      <div className="mobile-theme-dev__row">
        <button type="button" aria-label="이전 테마" onClick={onPrev}>
          ‹
        </button>
        <span>{MOBILE_THEME_LABELS[themeId]}</span>
        <button type="button" aria-label="다음 테마" onClick={onNext}>
          ›
        </button>
      </div>
      <button type="button" className="mobile-theme-dev__coach" onClick={onReplayCoach}>
        가이드
      </button>
    </div>
  )
}
