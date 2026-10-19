import { useEffect, useState, type RefObject } from 'react'
import { Cable, Signal, SlidersHorizontal, WifiOff } from 'lucide-react'
import { useI18n } from '../../i18n/LanguageProvider'
import type { TranslationKey } from '../../i18n/translations'
import {
  networkKind,
  useBatteryStatus,
  useNetworkStatus,
} from './useDeviceStatus'
import './PortfolioTheme.css'

type StatusPanel = 'control'

interface StatusClusterProps {
  openId: string | null
  baseId: string
  clockLabel: string
  clockDateTime: string
  popoverRef: RefObject<HTMLDivElement | null>
  onToggle: (id: StatusPanel) => void
}

function applyPortfolioTheme(dark: boolean, bgEffect: boolean, brightness: number) {
  const root = document.documentElement
  root.dataset.theme = dark ? 'dark' : 'light'
  root.dataset.bgEffect = bgEffect ? 'on' : 'off'
  root.style.setProperty('--kv-brightness', String(brightness))
}

const BATTERY_FILL_MAX = 20.5
const BATTERY_FILL_CAP = 0.85

function BatteryIcon({ level }: { level: number | null }) {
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

function WifiSignal() {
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

function Switch({
  pressed,
  label,
  onClick,
}: {
  pressed: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className={`menu-bar__switch${pressed ? ' is-on' : ''}`}
      role="switch"
      aria-checked={pressed}
      aria-label={label}
      onClick={onClick}
    >
      <span />
    </button>
  )
}

export default function StatusCluster({
  openId,
  baseId,
  clockLabel,
  clockDateTime,
  popoverRef,
  onToggle,
}: StatusClusterProps) {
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
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  const [bgEffect, setBgEffect] = useState(() => document.documentElement.dataset.bgEffect === 'on')
  const [brightness, setBrightness] = useState(() => {
    const value = Number(document.documentElement.style.getPropertyValue('--kv-brightness'))
    return Number.isFinite(value) && value >= 0.5 && value <= 1 ? value : 1
  })

  useEffect(() => {
    applyPortfolioTheme(dark, bgEffect, brightness)
  }, [dark, bgEffect, brightness])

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

      <div className="menu-bar__slot menu-bar__slot--end">
        <button
          type="button"
          className="menu-bar__icon-btn"
          aria-label={t('controlTitle')}
          aria-haspopup="dialog"
          aria-expanded={openId === 'control'}
          aria-controls={`${baseId}-control`}
          onClick={() => onToggle('control')}
        >
          <SlidersHorizontal strokeWidth={1.75} />
        </button>
        {openId === 'control' ? (
          <div
            ref={popoverRef}
            id={`${baseId}-control`}
            className="menu-bar__dropdown menu-bar__control"
            role="dialog"
            aria-label={t('controlTitle')}
            tabIndex={-1}
          >
            <p className="menu-bar__popover-title">{t('controlTitle')}</p>
            <div className="menu-bar__row">
              <span>Wi-Fi</span>
              <span className="menu-bar__row-value">{netSummary.replace(/\.$/, '')}</span>
            </div>
            <div className="menu-bar__row">
              <span>{t('controlDark')}</span>
              <Switch pressed={dark} label={t('controlDark')} onClick={() => setDark((value) => !value)} />
            </div>
            <div className="menu-bar__row">
              <span>{t('controlBg')}</span>
              <Switch
                pressed={bgEffect}
                label={t('controlBg')}
                onClick={() => setBgEffect((value) => !value)}
              />
            </div>
            <label className="menu-bar__slider">
              <span>{t('controlBrightness')}</span>
              <input
                type="range"
                min={50}
                max={100}
                step={1}
                value={Math.round(brightness * 100)}
                aria-valuemin={50}
                aria-valuemax={100}
                aria-valuenow={Math.round(brightness * 100)}
                onChange={(event) => setBrightness(Number(event.target.value) / 100)}
              />
            </label>
            <p className="menu-bar__note">{t('controlNote')}</p>
          </div>
        ) : null}
      </div>

      <time className="menu-bar__clock" dateTime={clockDateTime} aria-live="polite">
        {clockLabel}
      </time>
    </div>
  )
}
