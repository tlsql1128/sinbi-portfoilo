import { useEffect, useRef } from 'react'
import { CAMERA_CONFIG, coverScale } from './kvBackgroundMode'

export function useMouseTilt(active: boolean) {
  const sceneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scene = sceneRef.current
    const frame = scene?.parentElement
    if (!scene || !frame || !active) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    let raf = 0
    let running = false
    let listening = false
    let rotX = 0
    let rotY = 0
    let targetX = 0
    let targetY = 0
    let scale: number = CAMERA_CONFIG.scale

    const fit = () => {
      const bounds = frame.getBoundingClientRect()
      scale = coverScale(bounds.width || window.innerWidth, bounds.height || window.innerHeight)
    }

    const write = () => {
      scene.style.transform = `rotateX(${rotX.toFixed(3)}deg) rotateY(${rotY.toFixed(3)}deg) scale(${scale.toFixed(4)})`
    }

    const stop = () => {
      running = false
      window.cancelAnimationFrame(raf)
    }

    const tick = () => {
      rotX += (targetX - rotX) * CAMERA_CONFIG.smoothing
      rotY += (targetY - rotY) * CAMERA_CONFIG.smoothing
      const settled = Math.abs(targetX - rotX) < 0.01 && Math.abs(targetY - rotY) < 0.01
      if (settled) {
        rotX = targetX
        rotY = targetY
        write()
        running = false
        return
      }
      write()
      raf = window.requestAnimationFrame(tick)
    }

    const kick = () => {
      if (running || document.hidden) return
      running = true
      raf = window.requestAnimationFrame(tick)
    }

    const onMove = (event: MouseEvent) => {
      const bounds = frame.getBoundingClientRect()
      const within =
        bounds.width > 0 &&
        bounds.height > 0 &&
        event.clientX >= bounds.left &&
        event.clientX <= bounds.right &&
        event.clientY >= bounds.top &&
        event.clientY <= bounds.bottom
      if (!within) {
        targetX = 0
        targetY = 0
        kick()
        return
      }
      const nx = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2))
      const ny = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2))
      targetX = ny * CAMERA_CONFIG.maxRotateX
      targetY = -nx * CAMERA_CONFIG.maxRotateY
      kick()
    }

    const detach = () => {
      if (!listening) return
      listening = false
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('resize', onResize)
      stop()
      targetX = 0
      targetY = 0
      rotX = 0
      rotY = 0
      scene.style.transform = ''
      frame.classList.remove('is-tilt')
    }

    const attach = () => {
      if (listening) return
      listening = true
      frame.classList.add('is-tilt')
      fit()
      write()
      window.addEventListener('mousemove', onMove, { passive: true })
      window.addEventListener('resize', onResize)
    }

    const onResize = () => {
      fit()
      write()
    }

    const sync = () => {
      const enabled = !motion.matches && fine.matches && !document.hidden
      if (enabled) attach()
      else detach()
    }

    sync()
    motion.addEventListener('change', sync)
    fine.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      motion.removeEventListener('change', sync)
      fine.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      detach()
    }
  }, [active])

  return sceneRef
}
