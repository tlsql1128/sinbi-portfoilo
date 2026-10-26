import flowerVideo from '../../assets/images/wallpaper/fl.mp4'
import kvMotionVideo from '../../assets/images/wallpaper/kv.mp4'
import objetVideo from '../../assets/images/wallpaper/ov.mp4'

export type WallpaperId = 'classic' | 'ribbon' | 'motion' | 'flower'

export type WallpaperPrefs = {
  id: WallpaperId
  motionPlay: boolean
}

export const WALLPAPER_STORAGE_KEY = 'sinbi-wallpaper-v1'

/** First visit default — ribbon (new KV). */
export const WALLPAPER_DEFAULT_ID: WallpaperId = 'ribbon'

export const OBJET_VIDEO_SRC = objetVideo
export const MOTION_VIDEO_SRC = kvMotionVideo
export const FLOWER_VIDEO_SRC = flowerVideo

/** classic = 오브제 video; motion/flower remain video themes. */
const VIDEO_WALLPAPERS = new Set<WallpaperId>(['classic', 'motion', 'flower'])

export function isVideoWallpaper(id: WallpaperId) {
  return VIDEO_WALLPAPERS.has(id)
}

export function wallpaperVideoSrc(id: WallpaperId): string | null {
  if (id === 'classic') return OBJET_VIDEO_SRC
  if (id === 'motion') return MOTION_VIDEO_SRC
  if (id === 'flower') return FLOWER_VIDEO_SRC
  return null
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function isWallpaperId(value: unknown): value is WallpaperId {
  return value === 'classic' || value === 'ribbon' || value === 'motion' || value === 'flower'
}

export function defaultWallpaperPrefs(): WallpaperPrefs {
  return {
    id: WALLPAPER_DEFAULT_ID,
    motionPlay: !prefersReducedMotion(),
  }
}

export function loadWallpaperPrefs(): WallpaperPrefs {
  const fallback = defaultWallpaperPrefs()
  try {
    const raw = window.localStorage.getItem(WALLPAPER_STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Record<string, unknown>
    return {
      id: isWallpaperId(parsed.id) ? parsed.id : fallback.id,
      motionPlay: typeof parsed.motionPlay === 'boolean' ? parsed.motionPlay : fallback.motionPlay,
    }
  } catch {
    return fallback
  }
}

export function saveWallpaperPrefs(prefs: WallpaperPrefs) {
  try {
    window.localStorage.setItem(WALLPAPER_STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    /* quota / private mode */
  }
}
