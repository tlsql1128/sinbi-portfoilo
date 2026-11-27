/** PC first-visit guide completion — separate from tablet / mobile coach keys. */
export const PC_COACH_STORAGE_KEY = 'sinbi-pc-coach-done-v1'

export function hasPcCoachDone() {
  try {
    return localStorage.getItem(PC_COACH_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function markPcCoachDone() {
  try {
    localStorage.setItem(PC_COACH_STORAGE_KEY, '1')
  } catch {
    /* private mode */
  }
}
