import { useEffect, useRef, useState } from 'react'

/** In-memory frame cache so scrolling back does not re-download. */
const frameCache = new Map<string, string>()

type GalleryVideoThumbProps = {
  src: string
  poster?: string
}

/**
 * Shows a still frame for gallery grid cells.
 * Prefers an explicit poster; otherwise captures one frame when the cell
 * enters the scroll viewport (avoids loading every video up front).
 */
export default function GalleryVideoThumb({ src, poster }: GalleryVideoThumbProps) {
  const wrapRef = useRef<HTMLSpanElement>(null)
  const [frame, setFrame] = useState<string | undefined>(() => poster || frameCache.get(src))
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (poster) {
      setFrame(poster)
      return
    }
    const cached = frameCache.get(src)
    if (cached) {
      setFrame(cached)
      return
    }

    const node = wrapRef.current
    if (!node) return

    const root = node.closest('.gallery__scroll')
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true)
      },
      {
        root: root instanceof Element ? root : null,
        rootMargin: '120px 0px',
        threshold: 0.01,
      },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [src, poster])

  useEffect(() => {
    if (poster || frame || !visible) return

    let cancelled = false
    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    video.src = src

    const cleanup = () => {
      video.removeAttribute('src')
      video.load()
    }

    const capture = () => {
      if (cancelled) return
      const w = video.videoWidth
      const h = video.videoHeight
      if (!w || !h) return

      const maxSide = 480
      const scale = Math.min(1, maxSide / Math.max(w, h))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(w * scale))
      canvas.height = Math.max(1, Math.round(h * scale))
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

      let dataUrl = ''
      try {
        dataUrl = canvas.toDataURL('image/jpeg', 0.72)
      } catch {
        // CORS / tainted canvas — keep live video preview instead
        return
      }
      if (!dataUrl || cancelled) return
      frameCache.set(src, dataUrl)
      setFrame(dataUrl)
      cleanup()
    }

    const onLoaded = () => {
      const seekTo = Math.min(0.12, Number.isFinite(video.duration) ? video.duration * 0.05 : 0.12)
      const onSeeked = () => {
        video.removeEventListener('seeked', onSeeked)
        capture()
      }
      video.addEventListener('seeked', onSeeked)
      try {
        video.currentTime = seekTo
      } catch {
        capture()
      }
    }

    video.addEventListener('loadeddata', onLoaded, { once: true })
    video.addEventListener('error', cleanup, { once: true })

    return () => {
      cancelled = true
      video.removeEventListener('loadeddata', onLoaded)
      cleanup()
    }
  }, [src, poster, frame, visible])

  if (frame) {
    return <img src={frame} alt="" draggable={false} loading="lazy" />
  }

  return (
    <span ref={wrapRef} className="gallery__cell-video" aria-hidden="true">
      {visible ? (
        <video src={`${src}#t=0.1`} muted playsInline preload="metadata" draggable={false} />
      ) : (
        <span className="gallery__cell-fallback" />
      )}
    </span>
  )
}
