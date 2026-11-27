import { useSyncExternalStore } from 'react'

/**
 * Startup order: intro → coach marks → location prompt.
 * Weather widgets must not call geolocation until this gate opens.
 * The gate opens when the first-visit coach is finished/skipped, or immediately
 * when there is no coach to show (returning visitor, project deep link, ...).
 * Module-level on purpose: it survives device-branch remounts within a page load.
 */
let open = false
const listeners = new Set<() => void>()

export function openLocationGate() {
  if (open) return
  open = true
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useLocationGate() {
  return useSyncExternalStore(
    subscribe,
    () => open,
    () => false,
  )
}
