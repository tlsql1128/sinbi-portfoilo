import { useEffect, useRef, type RefObject } from 'react'

const LONG_PRESS_MS = 500
const MOVE_CANCEL_PX = 10
const SWIPE_THRESHOLD = 56

type UseTabletThemeModeOptions = {
  enabled: boolean
  active: boolean
  targetRef: RefObject<HTMLElement | null>
  onEnter: () => void
  onPrev: () => void
  onNext: () => void
  onCancel: () => void
}

function haptic() {
  try {
    navigator.vibrate?.(12)
  } catch {
    /* unsupported */
  }
}

/**
 * Tablet theme mode: long-press empty background to enter (stays on),
 * then swipe / drag / ←→ to change. Escape cancels. Does not alter mobile gesture.
 */
export function useTabletThemeMode({
  enabled,
  active,
  targetRef,
  onEnter,
  onPrev,
  onNext,
  onCancel,
}: UseTabletThemeModeOptions) {
  const onEnterRef = useRef(onEnter)
  const onPrevRef = useRef(onPrev)
  const onNextRef = useRef(onNext)
  const onCancelRef = useRef(onCancel)
  onEnterRef.current = onEnter
  onPrevRef.current = onPrev
  onNextRef.current = onNext
  onCancelRef.current = onCancel

  useEffect(() => {
    const node = targetRef.current
    if (!enabled || !node) return

    let pressTimer = 0
    let pointerId: number | null = null
    let startX = 0
    let startY = 0
    let consumed = false

    const clearPress = () => {
      if (pressTimer) {
        window.clearTimeout(pressTimer)
        pressTimer = 0
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return
      if (event.target !== node) return
      pointerId = event.pointerId
      startX = event.clientX
      startY = event.clientY
      consumed = false
      clearPress()

      if (active) {
        try {
          node.setPointerCapture(event.pointerId)
        } catch {
          /* ignore */
        }
        return
      }

      pressTimer = window.setTimeout(() => {
        pressTimer = 0
        onEnterRef.current()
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
      const dx = event.clientX - startX
      const dy = event.clientY - startY

      if (!active && pressTimer) {
        if (Math.hypot(dx, dy) > MOVE_CANCEL_PX) clearPress()
        return
      }

      if (!active || consumed) return
      if (Math.abs(dx) < SWIPE_THRESHOLD) return
      consumed = true
      if (dx < 0) onNextRef.current()
      else onPrevRef.current()
      startX = event.clientX
      startY = event.clientY
      consumed = false
    }

    const onPointerUp = (event: PointerEvent) => {
      if (pointerId !== null && event.pointerId !== pointerId) return
      clearPress()
      pointerId = null
      consumed = false
    }

    const onContextMenu = (event: Event) => {
      event.preventDefault()
    }

    node.addEventListener('pointerdown', onPointerDown)
    node.addEventListener('pointermove', onPointerMove)
    node.addEventListener('pointerup', onPointerUp)
    node.addEventListener('pointercancel', onPointerUp)
    node.addEventListener('contextmenu', onContextMenu)

    return () => {
      clearPress()
      node.removeEventListener('pointerdown', onPointerDown)
      node.removeEventListener('pointermove', onPointerMove)
      node.removeEventListener('pointerup', onPointerUp)
      node.removeEventListener('pointercancel', onPointerUp)
      node.removeEventListener('contextmenu', onContextMenu)
    }
  }, [enabled, active, targetRef])

  useEffect(() => {
    if (!enabled || !active) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCancelRef.current()
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        onPrevRef.current()
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        onNextRef.current()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enabled, active])
}
