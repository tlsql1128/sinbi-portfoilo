export type KvBackgroundMode = 'original' | 'floating' | '3d' | 'animated'

// original: still kv.png. floating: automatic bob. 3d: mouse camera tilt.
// animated: the earlier four-layer background, kept available.
export const KV_BACKGROUND_MODE: KvBackgroundMode = '3d'

export const CAMERA_CONFIG = {
  perspective: 1200,
  maxRotateX: 4.4,
  maxRotateY: 5.8,
  smoothing: 0.065,
  scale: 1.08,
} as const

export const LAYER_DEPTH = {
  base: 0,
  top: 18,
  mid: 46,
  bottom: 80,
} as const

export function layerFit(depth: number) {
  return (CAMERA_CONFIG.perspective - depth) / CAMERA_CONFIG.perspective
}

export function coverScale(width: number, height: number) {
  const yaw = ((CAMERA_CONFIG.maxRotateY + 0.8) * Math.PI) / 180
  const pitch = ((CAMERA_CONFIG.maxRotateX + 0.7) * Math.PI) / 180
  const distance = CAMERA_CONFIG.perspective
  const denom =
    distance * Math.cos(yaw) - (width / 2) * Math.sin(yaw) - (height / 2) * Math.sin(pitch)
  if (denom <= 1) return 1.2
  return Math.min(1.24, Math.max(CAMERA_CONFIG.scale, (distance / denom) * 1.04))
}
