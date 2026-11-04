import { memo, useEffect, useRef, useState } from 'react'
import kvMotionPoster from '../../assets/images/wallpaper/kv-1.png'
import KvBackgroundNew from './KvBackgroundNew'
import { isVideoWallpaper, wallpaperVideoSrc, type WallpaperId } from './wallpaper'
import './KvWallpaper.css'

interface KvWallpaperProps {
  id: WallpaperId
  motionPlay: boolean
}

function KvWallpaper({ id, motionPlay }: KvWallpaperProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [videoFailed, setVideoFailed] = useState(false)
  const ribbonActive = id === 'ribbon'
  const videoActive = isVideoWallpaper(id)
  const videoSrc = wallpaperVideoSrc(id)
  const shouldPlayVideo = videoActive && motionPlay && !videoFailed && Boolean(videoSrc)
  const isWave = id === 'motion'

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

    if (!shouldPlayVideo) {
      if (!video.paused) video.pause()
      return
    }

    video.preload = 'auto'
    video.muted = true
    video.defaultMuted = true
    video.playsInline = true
    video.disablePictureInPicture = true

    let cancelled = false
    const play = () => {
      if (cancelled || !video.paused) return
      void video.play().catch(() => {
        if (!cancelled) setVideoFailed(true)
      })
    }

    if (video.readyState >= 2) play()
    else video.addEventListener('loadeddata', play, { once: true })

    return () => {
      cancelled = true
      video.removeEventListener('loadeddata', play)
    }
  }, [shouldPlayVideo, videoSrc])

  return (
    <div className="kv-wallpaper" aria-hidden="true">
      <div className={`kv-wallpaper__layer${ribbonActive ? ' is-active' : ''}`}>
        {/* Keep mounted so ribbon appear animation is not replayed on every switch. */}
        <KvBackgroundNew active={ribbonActive} />
      </div>

      <div
        className={`kv-wallpaper__layer${videoActive ? ' is-active' : ''}${
          isWave ? ' kv-wallpaper__layer--wave' : ''
        }`}
      >
        {videoFailed || !videoSrc ? (
          <img src={kvMotionPoster} alt="" className="kv-wallpaper__img" draggable={false} />
        ) : (
          <video
            ref={videoRef}
            className={`kv-wallpaper__video${
              id === 'flower' ? ' kv-wallpaper__video--flower' : ''
            }${id === 'classic' ? ' kv-wallpaper__video--objet' : ''}${
              isWave ? ' kv-wallpaper__video--wave' : ''
            }`}
            poster={isWave ? kvMotionPoster : undefined}
            muted
            loop
            playsInline
            autoPlay={shouldPlayVideo}
            preload={videoActive ? 'auto' : 'none'}
            onError={() => setVideoFailed(true)}
          />
        )}
      </div>
    </div>
  )
}

export default memo(KvWallpaper)
