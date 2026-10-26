import { useEffect, useState } from 'react'

export type DeviceType = 'desktop' | 'tablet' | 'mobile'

/** CSS px breakpoints — keep in sync with touch styles. */
export const DEVICE_MOBILE_MAX = 768
export const DEVICE_TABLET_MAX = 1024

export function getDeviceType(width = typeof window !== 'undefined' ? window.innerWidth : 1280): DeviceType {
  if (width <= DEVICE_MOBILE_MAX) return 'mobile'
  if (width <= DEVICE_TABLET_MAX) return 'tablet'
  return 'desktop'
}

export function useDeviceType(): DeviceType {
  const [device, setDevice] = useState<DeviceType>(() => getDeviceType())

  useEffect(() => {
    const sync = () => setDevice(getDeviceType(window.innerWidth))
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [])

  return device
}
