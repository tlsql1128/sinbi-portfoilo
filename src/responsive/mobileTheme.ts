import flowBg from '../assets/images/mo/flow.png'
import objetBg from '../assets/images/mo/objet.png'
import pureBg from '../assets/images/mo/pure.png'

export type MobileThemeId = 'flow' | 'objet' | 'pure'

export const MOBILE_THEME_ORDER: MobileThemeId[] = ['flow', 'objet', 'pure']

export const MOBILE_THEME_LABELS: Record<MobileThemeId, string> = {
  flow: 'Flow',
  objet: 'Objet',
  pure: 'Pure',
}

export const MOBILE_THEME_IMAGES: Record<MobileThemeId, string> = {
  flow: flowBg,
  objet: objetBg,
  pure: pureBg,
}

/** Separate from PC wallpaper prefs (`sinbi-wallpaper-*`). */
const THEME_STORAGE_KEY = 'sinbi-mobile-theme-v1'
export const MOBILE_COACH_STORAGE_KEY = 'sinbi-mobile-coach-done-v1'

function isThemeId(value: string | null): value is MobileThemeId {
  return value === 'flow' || value === 'objet' || value === 'pure'
}

export function loadMobileTheme(): MobileThemeId {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY)
    if (isThemeId(raw)) return raw
  } catch {
    /* private mode */
  }
  return 'flow'
}

export function saveMobileTheme(id: MobileThemeId) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, id)
  } catch {
    /* private mode */
  }
}

export function nextMobileTheme(id: MobileThemeId): MobileThemeId {
  const index = MOBILE_THEME_ORDER.indexOf(id)
  return MOBILE_THEME_ORDER[(index + 1) % MOBILE_THEME_ORDER.length]
}

export function prevMobileTheme(id: MobileThemeId): MobileThemeId {
  const index = MOBILE_THEME_ORDER.indexOf(id)
  return MOBILE_THEME_ORDER[(index - 1 + MOBILE_THEME_ORDER.length) % MOBILE_THEME_ORDER.length]
}

export function hasMobileCoachDone() {
  try {
    return localStorage.getItem(MOBILE_COACH_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function markMobileCoachDone() {
  try {
    localStorage.setItem(MOBILE_COACH_STORAGE_KEY, '1')
  } catch {
    /* private mode */
  }
}

export function clearMobileCoachDone() {
  try {
    localStorage.removeItem(MOBILE_COACH_STORAGE_KEY)
  } catch {
    /* private mode */
  }
}
