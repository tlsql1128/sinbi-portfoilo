import { useEffect, useState } from 'react'

export type DeviceType = 'desktop' | 'tablet' | 'mobile'

/**
 * Must stay aligned with CSS `@media (max-width: …)`.
 * DevTools 402px frames apply CSS media queries; `innerWidth` alone can disagree.
 * mobile ≤767 · tablet 768–1024 · desktop ≥1025
 */
export const DEVICE_MOBILE_MAX = 767
export const DEVICE_TABLET_MAX = 1024

export function getDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'desktop'

  // Prefer matchMedia so JS branch matches the CSS viewport (e.g. 402×824).
  if (window.matchMedia(`(max-width: ${DEVICE_MOBILE_MAX}px)`).matches) return 'mobile'
  if (window.matchMedia(`(max-width: ${DEVICE_TABLET_MAX}px)`).matches) return 'tablet'
  return 'desktop'
}

export function useDeviceType(): DeviceType {
  const [device, setDevice] = useState<DeviceType>(() => getDeviceType())

  useEffect(() => {
    const mobileMq = window.matchMedia(`(max-width: ${DEVICE_MOBILE_MAX}px)`)
    const tabletMq = window.matchMedia(`(max-width: ${DEVICE_TABLET_MAX}px)`)

    const sync = () => setDevice(getDeviceType())
    sync()

    mobileMq.addEventListener('change', sync)
    tabletMq.addEventListener('change', sync)
    window.addEventListener('resize', sync)
    window.visualViewport?.addEventListener('resize', sync)

    return () => {
      mobileMq.removeEventListener('change', sync)
      tabletMq.removeEventListener('change', sync)
      window.removeEventListener('resize', sync)
      window.visualViewport?.removeEventListener('resize', sync)
    }
  }, [])

  return device
}
