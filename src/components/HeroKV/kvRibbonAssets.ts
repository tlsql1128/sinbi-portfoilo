import ribbon1 from '../../assets/images/ribbon/kv-ribbon-1.webp'
import ribbon2 from '../../assets/images/ribbon/kv-ribbon-2.webp'
import ribbon3 from '../../assets/images/ribbon/kv-ribbon-3.webp'
import ribbon4 from '../../assets/images/ribbon/kv-ribbon-4.webp'
import progress1 from '../../assets/images/ribbon/kv-progress-1.webp'
import progress2 from '../../assets/images/ribbon/kv-progress-2.webp'
import progress3 from '../../assets/images/ribbon/kv-progress-3.webp'
import progress4 from '../../assets/images/ribbon/kv-progress-4.webp'

export const ART_W = 1920
export const ART_H = 970

/** Path index → ribbon / geodesic progress map */
export const RIBBON_SRCS = [ribbon4, ribbon1, ribbon2, ribbon3] as const
export const PROGRESS_SRCS = [progress4, progress1, progress2, progress3] as const

const ALL_SRCS = [...RIBBON_SRCS, ...PROGRESS_SRCS]

let prefetchPromise: Promise<void> | null = null

/** Warm HTTP cache + browser image decode as early as possible. */
export function prefetchKvRibbonAssets(): Promise<void> {
  if (prefetchPromise) return prefetchPromise
  prefetchPromise = Promise.all(
    ALL_SRCS.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image()
          img.decoding = 'async'
          img.onload = () => {
            if (typeof img.decode === 'function') {
              void img.decode().finally(() => resolve())
            } else {
              resolve()
            }
          }
          img.onerror = () => resolve()
          img.src = src
        }),
    ),
  ).then(() => undefined)
  return prefetchPromise
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Failed to load ${src}`))
    img.src = src
  })
}
