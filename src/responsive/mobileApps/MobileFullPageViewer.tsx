import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

type MobileFullPageViewerProps = {
  src: string
  title: string
  onClose: () => void
}

/** Tall detail-page viewer with scroll + optional pinch zoom. */
export default function MobileFullPageViewer({ src, title, onClose }: MobileFullPageViewerProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const pinchRef = useRef<{ dist: number; scale: number } | null>(null)

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  const distance = (a: { clientX: number; clientY: number }, b: { clientX: number; clientY: number }) => {
    const dx = a.clientX - b.clientX
    const dy = a.clientY - b.clientY
    return Math.hypot(dx, dy)
  }

  return (
    <div className="mo-fullpage" role="dialog" aria-modal="true" aria-label={title}>
      <header className="mo-fullpage__bar">
        <p>{title}</p>
        <button type="button" aria-label="닫기" onClick={onClose}>
          <X size={20} />
        </button>
      </header>
      <div
        ref={scrollerRef}
        className="mo-fullpage__scroll"
        onTouchStart={(event) => {
          if (event.touches.length === 2) {
            pinchRef.current = {
              dist: distance(event.touches[0], event.touches[1]),
              scale,
            }
          }
        }}
        onTouchMove={(event) => {
          if (event.touches.length === 2 && pinchRef.current) {
            event.preventDefault()
            const next = distance(event.touches[0], event.touches[1]) / pinchRef.current.dist
            setScale(Math.min(3, Math.max(1, pinchRef.current.scale * next)))
          }
        }}
        onTouchEnd={(event) => {
          if (event.touches.length < 2) pinchRef.current = null
        }}
      >
        <img
          src={src}
          alt={`${title} 상세페이지 전체`}
          style={{ transform: `scale(${scale})`, transformOrigin: 'top center' }}
          draggable={false}
        />
      </div>
    </div>
  )
}
