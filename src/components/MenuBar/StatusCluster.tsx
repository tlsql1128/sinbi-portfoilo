import { useEffect, useState } from 'react'
import { Cable, Signal, WifiOff } from 'lucide-react'
import { useI18n } from '../../i18n/LanguageProvider'
import type { TranslationKey } from '../../i18n/translations'
import {
  networkKind,
  useBatteryStatus,
  useNetworkStatus,
} from './useDeviceStatus'
import './PortfolioTheme.css'

interface StatusClusterProps {
  clockLabel: string
  clockDateTime: string
}

export function BatteryIcon({ level }: { level: number | null }) {
  const BATTERY_FILL_MAX = 20.5
  const BATTERY_FILL_CAP = 0.85
  const ratio = level == null ? 0 : Math.min(BATTERY_FILL_CAP, Math.max(0, level))
  const fillWidth = ratio === 0 ? 0 : Math.max(1.5, BATTERY_FILL_MAX * ratio)

  return (
    <svg className="menu-bar__battery" viewBox="0 0 28 13" aria-hidden="true">
      <rect className="menu-bar__battery-shell" x="0.7" y="0.75" width="23.5" height="11.5" rx="2.45" />
      <rect className="menu-bar__battery-cap" x="24.85" y="4.15" width="1.85" height="4.7" rx="0.75" />
      {fillWidth > 0 ? (
        <rect className="menu-bar__battery-fill" x="2.05" y="2.15" width={fillWidth} height="8.7" rx="1.15" />
      ) : null}
    </svg>
  )
}

function useSignalBars() {
  const [bars, setBars] = useState<2 | 3>(3)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let timer = 0
    let active = true

    const stop = () => window.clearTimeout(timer)

    const schedule = () => {
      stop()
      if (!active || media.matches) return
      const wait = 5000 + Math.round(Math.random() * 3000)
      timer = window.setTimeout(() => {
        if (!active || media.matches) return
        setBars((value) => (value === 3 ? 2 : 3))
        schedule()
      }, wait)
    }

    const onChange = () => {
      if (media.matches) {
        stop()
        setBars(3)
        return
      }
      schedule()
    }

    onChange()
    media.addEventListener('change', onChange)
    return () => {
      active = false
      stop()
      media.removeEventListener('change', onChange)
    }
  }, [])

  return bars
}

export function WifiSignal() {
  const bars = useSignalBars()

  return (
    <svg
      className="menu-bar__wifi"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h.01" />
      <path className={bars === 3 ? 'menu-bar__wifi-arc' : 'menu-bar__wifi-arc is-off'} d="M2 8.82a15 15 0 0 1 20 0" />
      <path d="M5 12.859a10 10 0 0 1 14 0" />
      <path d="M8.5 16.429a5 5 0 0 1 7 0" />
    </svg>
  )
}

function NetworkIcon({ online, type }: { online: boolean; type: string | null }) {
  if (!online || type === 'none') return <WifiOff strokeWidth={1.75} />
  if (type === 'cellular') return <Signal strokeWidth={1.75} />
  if (type === 'ethernet') return <Cable strokeWidth={1.75} />
  return <WifiSignal />
}

export default function StatusCluster({ clockLabel, clockDateTime }: StatusClusterProps) {
  const { t } = useI18n()
  const network = useNetworkStatus()
  const battery = useBatteryStatus()
  const netKey = {
    offline: 'netOffline',
    wifi: 'netWifi',
    cellular: 'netCellular',
    ethernet: 'netEthernet',
    online: 'netOnline',
  }[networkKind(network)] as TranslationKey
  const netSummary = t(netKey)
  const percent = battery.supported && battery.level != null ? Math.round(battery.level * 100) : null

  return (
    <div className="menu-bar__right">
      <div className="menu-bar__slot menu-bar__slot--end">
        <span className="menu-bar__icon-btn menu-bar__icon-btn--static" role="img" aria-label={netSummary}>
          <NetworkIcon online={network.online} type={network.type} />
        </span>
      </div>

      <div className="menu-bar__slot menu-bar__slot--end">
        <span
          className="menu-bar__icon-btn menu-bar__icon-btn--static"
          role="img"
          aria-label={percent != null ? `${t('batteryTitle')} ${percent}%` : t('batteryTitle')}
        >
          <BatteryIcon level={battery.level} />
        </span>
      </div>

      <time className="menu-bar__clock" dateTime={clockDateTime} aria-live="polite">
        {clockLabel}
      </time>
    </div>
  )
}
