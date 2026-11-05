import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

type MobileMediaViewerProps = {
  src: string
  alt?: string
  type?: 'image' | 'video'
  poster?: string
  onClose: () => void
  onPrev?: () => void
  onNext?: () => void
  counter?: string
}

/** Full-screen image/video viewer with swipe + pinch/drag for images. */
export default function MobileMediaViewer({
  src,
  alt = '',
  type = 'image',
  poster,
  onClose,
  onPrev,
  onNext,
  counter,
}: MobileMediaViewerProps) {
  const [chrome, setChrome] = useState(true)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const pinchRef = useRef<{ dist: number; scale: number } | null>(null)
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)
  const swipeRef = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    setScale(1)
    setOffset({ x: 0, y: 0 })
  }, [src])

  const distance = (a: { clientX: number; clientY: number }, b: { clientX: number; clientY: number }) => {
    const dx = a.clientX - b.clientX
    const dy = a.clientY - b.clientY
    return Math.hypot(dx, dy)
  }

  return (
    <div
      className={`mo-viewer${chrome ? ' is-chrome' : ''}`}
      onClick={() => setChrome((value) => !value)}
      onTouchStart={(event) => {
        if (type !== 'image') return
        if (event.touches.length === 2) {
          pinchRef.current = {
            dist: distance(event.touches[0], event.touches[1]),
            scale,
          }
          dragRef.current = null
          swipeRef.current = null
          return
        }
        if (event.touches.length === 1) {
          const touch = event.touches[0]
          if (scale > 1.02) {
            dragRef.current = { x: touch.clientX, y: touch.clientY, ox: offset.x, oy: offset.y }
          } else {
            swipeRef.current = { x: touch.clientX, y: touch.clientY }
          }
        }
      }}
      onTouchMove={(event) => {
        if (type !== 'image') return
        if (event.touches.length === 2 && pinchRef.current) {
          event.preventDefault()
          const next = distance(event.touches[0], event.touches[1]) / pinchRef.current.dist
          setScale(Math.min(4, Math.max(1, pinchRef.current.scale * next)))
          return
        }
        const touch = event.touches[0]
        if (!touch) return
        if (dragRef.current && scale > 1.02) {
          event.preventDefault()
          setOffset({
            x: dragRef.current.ox + (touch.clientX - dragRef.current.x),
            y: dragRef.current.oy + (touch.clientY - dragRef.current.y),
          })
        }
      }}
      onTouchEnd={(event) => {
        if (type !== 'image') return
        if (event.touches.length === 0 && swipeRef.current && scale <= 1.02) {
          const start = swipeRef.current
          const changed = event.changedTouches[0]
          const dx = changed.clientX - start.x
          const dy = changed.clientY - start.y
          if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy)) {
            if (dx < 0) onNext?.()
            else onPrev?.()
          }
        }
        if (event.touches.length < 2) pinchRef.current = null
        if (event.touches.length === 0) {
          dragRef.current = null
          swipeRef.current = null
          if (scale < 1.05) {
            setScale(1)
            setOffset({ x: 0, y: 0 })
          }
        }
      }}
    >
      {chrome ? (
        <button
          type="button"
          className="mo-viewer__close"
          aria-label="닫기"
          onClick={(event) => {
            event.stopPropagation()
            onClose()
          }}
        >
          <X size={20} />
        </button>
      ) : null}

      {type === 'video' ? (
        <video
          src={src}
          controls
          playsInline
          poster={poster}
          onClick={(event) => event.stopPropagation()}
        />
      ) : (
        <img
          src={src}
          alt={alt}
          draggable={false}
          style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
        />
      )}

      {chrome && counter ? <p className="mo-viewer__count">{counter}</p> : null}
    </div>
  )
}
