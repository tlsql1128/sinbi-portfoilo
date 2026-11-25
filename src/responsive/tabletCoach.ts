/** Tablet coach completion — separate from PC guide / mobile coach keys. */
export const TABLET_COACH_STORAGE_KEY = 'sinbi-tablet-coach-done-v1'

export function hasTabletCoachDone() {
  try {
    return localStorage.getItem(TABLET_COACH_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function markTabletCoachDone() {
  try {
    localStorage.setItem(TABLET_COACH_STORAGE_KEY, '1')
  } catch {
    /* private mode */
  }
}

export function clearTabletCoachDone() {
  try {
    localStorage.removeItem(TABLET_COACH_STORAGE_KEY)
  } catch {
    /* private mode */
  }
}
