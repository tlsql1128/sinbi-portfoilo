import { useEffect, useState } from 'react'

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

export default function TouchStatusBar() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="touch-status" aria-hidden="true">
      <span className="touch-status__time">{formatTime(now)}</span>
      <span className="touch-status__glyphs">
        <span className="touch-status__wifi" />
        <span className="touch-status__battery" />
      </span>
    </div>
  )
}
