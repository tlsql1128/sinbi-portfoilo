import { useEffect, useState } from 'react'

function formatTime(date: Date) {
  return date.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })
}

function formatDate(date: Date) {
  return date.toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
  })
}

type TouchStatusBarProps = {
  /** Show weekday/date beside the clock (tablet home). */
  showDate?: boolean
}

export default function TouchStatusBar({ showDate = false }: TouchStatusBarProps) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className={`touch-status${showDate ? ' touch-status--dated' : ''}`} aria-hidden="true">
      <span className="touch-status__leading">
        <span className="touch-status__time">{formatTime(now)}</span>
        {showDate ? <span className="touch-status__date">{formatDate(now)}</span> : null}
      </span>
      <span className="touch-status__glyphs">
        <span className="touch-status__wifi" />
        <span className="touch-status__battery" />
      </span>
    </div>
  )
}
