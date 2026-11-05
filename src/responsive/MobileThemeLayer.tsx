import { useEffect, useRef, useState } from 'react'
import { MOBILE_THEME_IMAGES, type MobileThemeId } from './mobileTheme'

type Layer = {
  key: number
  id: MobileThemeId
  visible: boolean
}

type MobileThemeLayerProps = {
  themeId: MobileThemeId
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Fixed full-bleed theme backgrounds with opacity crossfade. */
export default function MobileThemeLayer({ themeId }: MobileThemeLayerProps) {
  const keyRef = useRef(0)
  const [layers, setLayers] = useState<Layer[]>([{ key: 0, id: themeId, visible: true }])

  useEffect(() => {
    setLayers((current) => {
      const top = current[current.length - 1]
      if (top?.id === themeId) return current
      keyRef.current += 1
      const nextKey = keyRef.current
      if (prefersReducedMotion()) {
        return [{ key: nextKey, id: themeId, visible: true }]
      }
      return [
        ...current.map((layer) => ({ ...layer, visible: false })),
        { key: nextKey, id: themeId, visible: true },
      ].slice(-2)
    })
  }, [themeId])

  useEffect(() => {
    if (layers.length < 2) return
    const timer = window.setTimeout(() => {
      setLayers((current) => current.filter((layer) => layer.visible).slice(-1))
    }, 450)
    return () => window.clearTimeout(timer)
  }, [layers])

  return (
    <div className="mobile-theme-layer" aria-hidden="true">
      {layers.map((layer) => (
        <div
          key={layer.key}
          className={`mobile-theme-layer__bg${layer.visible ? ' is-on' : ''}`}
          style={{ backgroundImage: `url(${MOBILE_THEME_IMAGES[layer.id]})` }}
        />
      ))}
    </div>
  )
}
