import { useEffect, useState, type ReactNode, type RefObject } from 'react'
import {
  Battery,
  BatteryCharging,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  Cable,
  Signal,
  SlidersHorizontal,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { useI18n } from '../../i18n/LanguageProvider'
import type { TranslationKey } from '../../i18n/translations'
import {
  networkKind,
  useBatteryStatus,
  useNetworkStatus,
} from './useDeviceStatus'
import './PortfolioTheme.css'

type StatusPanel = 'wifi' | 'battery' | 'control'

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

function BatteryIcon({ level, charging }: { level: number | null; charging: boolean | null }) {
  if (level == null) return <Battery strokeWidth={1.75} />
  if (charging) return <BatteryCharging strokeWidth={1.75} />
  if (level <= 0.2) return <BatteryLow strokeWidth={1.75} />
  if (level <= 0.55) return <BatteryMedium strokeWidth={1.75} />
  return <BatteryFull strokeWidth={1.75} />
}

function NetworkIcon({ online, type }: { online: boolean; type: string | null }) {
  if (!online || type === 'none') return <WifiOff strokeWidth={1.75} />
  if (type === 'cellular') return <Signal strokeWidth={1.75} />
  if (type === 'ethernet') return <Cable strokeWidth={1.75} />
  return <Wifi strokeWidth={1.75} />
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

  const renderPopover = (id: StatusPanel, label: string, content: ReactNode) =>
    openId === id ? (
      <div
        ref={popoverRef}
        id={`${baseId}-${id}`}
        className="menu-bar__popover"
        role="dialog"
        aria-label={label}
        tabIndex={-1}
      >
        {content}
      </div>
    ) : null

  return (
    <div className="menu-bar__right">
      <div className="menu-bar__slot menu-bar__slot--end">
        <button
          type="button"
          className="menu-bar__icon-btn"
          aria-label="Wi-Fi"
          aria-haspopup="dialog"
          aria-expanded={openId === 'wifi'}
          aria-controls={`${baseId}-wifi`}
          onClick={() => onToggle('wifi')}
        >
          <NetworkIcon online={network.online} type={network.type} />
        </button>
        {renderPopover(
          'wifi',
          'Wi-Fi',
          <>
            <p className="menu-bar__popover-title">Wi-Fi</p>
            <p className="menu-bar__note">{netSummary}</p>
            <p className="menu-bar__note">{t('netDetail')}</p>
          </>,
        )}
      </div>

      <div className="menu-bar__slot menu-bar__slot--end">
        <button
          type="button"
          className="menu-bar__icon-btn"
          aria-label={percent != null ? `${t('batteryTitle')} ${percent}%` : t('batteryTitle')}
          aria-haspopup="dialog"
          aria-expanded={openId === 'battery'}
          aria-controls={`${baseId}-battery`}
          onClick={() => onToggle('battery')}
        >
          <BatteryIcon level={battery.level} charging={battery.charging} />
          {percent != null ? <span className="menu-bar__battery-level">{percent}%</span> : null}
        </button>
        {renderPopover(
          'battery',
          t('batteryTitle'),
          <>
            <p className="menu-bar__popover-title">{t('batteryTitle')}</p>
            {battery.supported && percent != null ? (
              <p className="menu-bar__note">
                {percent}% · {battery.charging ? t('batteryCharging') : t('batteryUsing')}
              </p>
            ) : (
              <p className="menu-bar__note">{t('batteryUnknown')}</p>
            )}
          </>,
        )}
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
        {renderPopover(
          'control',
          t('controlTitle'),
          <>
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
            <p className="menu-bar__note">
              {t('controlNote')}
            </p>
          </>,
        )}
      </div>

      <time className="menu-bar__clock" dateTime={clockDateTime} aria-live="polite">
        {clockLabel}
      </time>
    </div>
  )
}
