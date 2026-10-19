import { useEffect, useRef } from 'react'
import kvImage from '../../assets/images/kv.png'
import kvTop from '../../assets/images/kv-top.webp'
import kvMid from '../../assets/images/kv-m.webp'
import kvBottom from '../../assets/images/kv-bt-n.webp'
import kvBase from '../../assets/images/kv-base.webp'
import kvFront from '../../assets/images/kv-bt.webp'
import { CAMERA_CONFIG, KV_BACKGROUND_MODE, LAYER_DEPTH, layerFit } from './kvBackgroundMode'
import { useMouseTilt } from './useMouseTilt'
import './KvBackground.css'

function useBackgroundParallax(active: boolean) {
  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    if (!stage || !active) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    let frame = 0
    let currentX = 0
    let currentY = 0
    let targetX = 0
    let targetY = 0
    let running = false

    const write = () => {
      stage.style.setProperty('--kv-px', currentX.toFixed(4))
      stage.style.setProperty('--kv-py', currentY.toFixed(4))
    }

    const stop = () => {
      running = false
      window.cancelAnimationFrame(frame)
      window.removeEventListener('mousemove', onMove)
      currentX = 0
      currentY = 0
      targetX = 0
      targetY = 0
      write()
    }

    const tick = () => {
      currentX += (targetX - currentX) * 0.055
      currentY += (targetY - currentY) * 0.055
      if (Math.abs(targetX) < 0.001 && Math.abs(currentX) < 0.001) currentX = 0
      if (Math.abs(targetY) < 0.001 && Math.abs(currentY) < 0.001) currentY = 0
      write()
      frame = window.requestAnimationFrame(tick)
    }

    const onMove = (event: MouseEvent) => {
      const bounds = stage.getBoundingClientRect()
      const within =
        event.clientX >= bounds.left &&
        event.clientX <= bounds.right &&
        event.clientY >= bounds.top &&
        event.clientY <= bounds.bottom
      if (!within || bounds.width === 0 || bounds.height === 0) {
        targetX = 0
        targetY = 0
        return
      }
      targetX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2))
      targetY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2))
    }

    const sync = () => {
      stop()
      if (motion.matches || !fine.matches) return
      running = true
      window.addEventListener('mousemove', onMove, { passive: true })
      frame = window.requestAnimationFrame(tick)
    }

    sync()
    motion.addEventListener('change', sync)
    fine.addEventListener('change', sync)
    return () => {
      motion.removeEventListener('change', sync)
      fine.removeEventListener('change', sync)
      if (running) stop()
      else window.cancelAnimationFrame(frame)
    }
  }, [active])

  return stageRef
}

export default function KvBackground() {
  const animated = KV_BACKGROUND_MODE === 'animated'
  const tilt = KV_BACKGROUND_MODE === '3d'
  const stageRef = useBackgroundParallax(animated)
  const sceneRef = useMouseTilt(tilt)

  if (tilt) {
    const layers = [
      { id: 'base', src: kvBase, depth: LAYER_DEPTH.base },
      { id: 'top', src: kvTop, depth: LAYER_DEPTH.top },
      { id: 'mid', src: kvMid, depth: LAYER_DEPTH.mid },
      { id: 'bottom', src: kvBottom, depth: LAYER_DEPTH.bottom },
    ]
    return (
      <div className="hero-kv__bg" data-kv-background="3d" aria-hidden="true">
        <div className="kv-3d" style={{ perspective: `${CAMERA_CONFIG.perspective}px` }}>
          <div ref={sceneRef} className="kv-3d__scene">
            <div className="kv-3d__idle">
            {layers.map((layer) => (
              <div
                key={layer.id}
                className={`kv-3d__layer kv-3d__layer--${layer.id}`}
                style={{
                  ['--kv-z' as string]: `${layer.depth}px`,
                  ['--kv-fit' as string]: String(layerFit(layer.depth)),
                }}
              >
                <div className={`kv-3d__drift kv-3d__drift--${layer.id}`}>
                  <img src={layer.src} alt="" className="hero-kv__bg-img" draggable={false} />
                </div>
              </div>
            ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (KV_BACKGROUND_MODE === 'floating') {
    return (
      <div className="hero-kv__bg" data-kv-background="floating" aria-hidden="true">
        <img src={kvImage} alt="" className="hero-kv__bg-img" draggable={false} />
        <div className="kv-float kv-float--top">
          <img src={kvTop} alt="" className="hero-kv__bg-img" draggable={false} />
        </div>
        <div className="kv-float kv-float--bottom">
          <img src={kvBottom} alt="" className="hero-kv__bg-img" draggable={false} />
        </div>
      </div>
    )
  }

  if (!animated) {
    return (
      <div className="hero-kv__bg" data-kv-background="original" aria-hidden="true">
        <img src={kvImage} alt="" className="hero-kv__bg-img" draggable={false} />
      </div>
    )
  }

  return (
    <div className="hero-kv__bg" aria-hidden="true">
      <div ref={stageRef} className="kv-bg-stage">
        <img src={kvBase} alt="" className="kv-bg-layer" draggable={false} />
        <div className="kv-bg-float kv-bg-float--top">
          <img src={kvTop} alt="" className="kv-bg-layer kv-bg-shift--back" draggable={false} />
        </div>
        <div className="kv-bg-float kv-bg-float--front">
          <img src={kvFront} alt="" className="kv-bg-layer kv-bg-shift--front" draggable={false} />
        </div>
      </div>
    </div>
  )
}
