import { useEffect, useRef, useState } from 'react'
import kvMotionPoster from '../../assets/images/wallpaper/kv-1.png'
import KvBackgroundNew from './KvBackgroundNew'
import { isVideoWallpaper, wallpaperVideoSrc, type WallpaperId } from './wallpaper'
import './KvWallpaper.css'

interface KvWallpaperProps {
  id: WallpaperId
  motionPlay: boolean
}

export default function KvWallpaper({ id, motionPlay }: KvWallpaperProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [videoFailed, setVideoFailed] = useState(false)
  const ribbonActive = id === 'ribbon'
  const videoActive = isVideoWallpaper(id)
  const videoSrc = wallpaperVideoSrc(id)
  const shouldPlayVideo = videoActive && motionPlay && !videoFailed && Boolean(videoSrc)

  useEffect(() => {
    setVideoFailed(false)
  }, [videoSrc])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !videoSrc) return

    if (video.getAttribute('src') !== videoSrc) {
      video.src = videoSrc
      video.load()
    }

    if (shouldPlayVideo) {
      video.preload = 'auto'
      const play = () => {
        void video.play().catch(() => setVideoFailed(true))
      }
      if (video.readyState >= 2) play()
      else video.addEventListener('loadeddata', play, { once: true })
      return () => video.removeEventListener('loadeddata', play)
    }

    video.pause()
  }, [shouldPlayVideo, videoSrc])

  return (
    <div className="kv-wallpaper" aria-hidden="true">
      <div className={`kv-wallpaper__layer${ribbonActive ? ' is-active' : ''}`}>
        {/* Keep mounted so ribbon appear animation is not replayed on every switch. */}
        <KvBackgroundNew active={ribbonActive} />
      </div>

      <div className={`kv-wallpaper__layer${videoActive ? ' is-active' : ''}`}>
        {videoFailed || !videoSrc ? (
          <img src={kvMotionPoster} alt="" className="kv-wallpaper__img" draggable={false} />
        ) : (
          <video
            ref={videoRef}
            className={`kv-wallpaper__video${
              id === 'flower' ? ' kv-wallpaper__video--flower' : ''
            }${id === 'classic' ? ' kv-wallpaper__video--objet' : ''}`}
            poster={id === 'motion' ? kvMotionPoster : undefined}
            muted
            loop
            playsInline
            preload={videoActive ? 'auto' : 'none'}
            onError={() => setVideoFailed(true)}
          />
        )}
      </div>
    </div>
  )
}
