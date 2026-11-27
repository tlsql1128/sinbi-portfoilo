const POLL_MS = 150
const MAX_WAIT_MS = 10_000

type WhenHomeReadyOptions = {
  /** First check happens after this delay. */
  delay?: number
  /** Called if the home never became ready within the max wait. */
  onTimeout?: () => void
}

function isReady(selectors: string[]) {
  if (document.visibilityState !== 'visible') return false
  // Intro / language overlay still on screen → home is not really visible yet.
  if (document.querySelector('.intro-overlay')) return false
  return selectors.every((selector) => {
    const node = document.querySelector(selector)
    if (!node) return false
    const rect = node.getBoundingClientRect()
    return rect.width > 0 && rect.height > 0
  })
}

/**
 * Runs `onReady` as soon as the home screen is actually on screen:
 * intro overlay gone, tab visible, and every probe element laid out.
 * Returns a cancel function.
 */
export function whenHomeReady(
  selectors: string[],
  onReady: () => void,
  { delay = 0, onTimeout }: WhenHomeReadyOptions = {},
) {
  let cancelled = false
  let timer = 0
  const startedAt = performance.now()

  const check = () => {
    if (cancelled) return
    if (isReady(selectors)) {
      onReady()
      return
    }
    if (performance.now() - startedAt > MAX_WAIT_MS) {
      onTimeout?.()
      return
    }
    timer = window.setTimeout(check, POLL_MS)
  }

  timer = window.setTimeout(check, delay)
  return () => {
    cancelled = true
    window.clearTimeout(timer)
  }
}
