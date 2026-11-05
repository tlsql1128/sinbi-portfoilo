import { useEffect, useRef, type RefObject } from 'react'

const LONG_PRESS_MS = 450
const SWIPE_THRESHOLD = 56

type UseMobileThemeGestureOptions = {
  enabled: boolean
  targetRef: RefObject<HTMLElement | null>
  onPrev: () => void
  onNext: () => void
  onArmedChange?: (armed: boolean) => void
}

function haptic() {
  try {
    navigator.vibrate?.(12)
  } catch {
    /* unsupported */
  }
}

/** Long-press (~450ms) on empty background, then horizontal swipe to change theme. */
export function useMobileThemeGesture({
  enabled,
  targetRef,
  onPrev,
  onNext,
  onArmedChange,
}: UseMobileThemeGestureOptions) {
  const onPrevRef = useRef(onPrev)
  const onNextRef = useRef(onNext)
  const onArmedRef = useRef(onArmedChange)
  onPrevRef.current = onPrev
  onNextRef.current = onNext
  onArmedRef.current = onArmedChange

  useEffect(() => {
    const node = targetRef.current
    if (!enabled || !node) return

    let pressTimer = 0
    let armed = false
    let consumed = false
    let startX = 0
    let pointerId: number | null = null

    const setArmed = (next: boolean) => {
      if (armed === next) return
      armed = next
      onArmedRef.current?.(next)
    }

    const clearPress = () => {
      if (pressTimer) {
        window.clearTimeout(pressTimer)
        pressTimer = 0
      }
    }

    const end = () => {
      clearPress()
      setArmed(false)
      consumed = false
      pointerId = null
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      if (event.target !== node) return
      pointerId = event.pointerId
      startX = event.clientX
      consumed = false
      setArmed(false)
      clearPress()
      pressTimer = window.setTimeout(() => {
        pressTimer = 0
        setArmed(true)
        haptic()
      }, LONG_PRESS_MS)
      try {
        node.setPointerCapture(event.pointerId)
      } catch {
        /* ignore */
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      if (pointerId !== event.pointerId) return
      if (!armed || consumed) return
      const dx = event.clientX - startX
      if (Math.abs(dx) < SWIPE_THRESHOLD) return
      consumed = true
      if (dx < 0) onNextRef.current()
      else onPrevRef.current()
      startX = event.clientX
      consumed = false
    }

    const onPointerUp = (event: PointerEvent) => {
      if (pointerId !== null && event.pointerId !== pointerId) return
      end()
    }

    node.addEventListener('pointerdown', onPointerDown)
    node.addEventListener('pointermove', onPointerMove)
    node.addEventListener('pointerup', onPointerUp)
    node.addEventListener('pointercancel', onPointerUp)

    return () => {
      clearPress()
      node.removeEventListener('pointerdown', onPointerDown)
      node.removeEventListener('pointermove', onPointerMove)
      node.removeEventListener('pointerup', onPointerUp)
      node.removeEventListener('pointercancel', onPointerUp)
    }
  }, [enabled, targetRef])
}
