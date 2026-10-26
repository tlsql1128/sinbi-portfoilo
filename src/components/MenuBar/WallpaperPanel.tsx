import type { Ref } from 'react'
import flowerVideo from '../../assets/images/wallpaper/fl.mp4'
import objetVideo from '../../assets/images/wallpaper/ov.mp4'
import kvRibbonThumb from '../../assets/images/wallpaper/pl.webp'
import kvMotionThumb from '../../assets/images/wallpaper/we.webp'
import { useI18n } from '../../i18n/LanguageProvider'
import type { TranslationKey } from '../../i18n/translations'
import { isVideoWallpaper, type WallpaperId } from '../HeroKV/wallpaper'
import './WallpaperSettings.css'

const WALLPAPERS: Array<{
  id: WallpaperId
  labelKey: TranslationKey
  thumb: string
  motion?: boolean
  videoThumb?: boolean
}> = [
  { id: 'classic', labelKey: 'wallpaperClassic', thumb: objetVideo, videoThumb: true },
  { id: 'ribbon', labelKey: 'wallpaperRibbon', thumb: kvRibbonThumb },
  { id: 'motion', labelKey: 'wallpaperMotion', thumb: kvMotionThumb },
  { id: 'flower', labelKey: 'wallpaperFlower', thumb: flowerVideo, videoThumb: true },
]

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

function PlayGlyph() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true">
      <path fill="currentColor" d="M3.2 1.6v8.8L10.4 6 3.2 1.6Z" />
    </svg>
  )
}

interface WallpaperPanelProps {
  id: string
  wallpaperId: WallpaperId
  onWallpaperChange: (id: WallpaperId) => void
  motionPlay: boolean
  onMotionPlayChange: (next: boolean) => void
  panelRef?: Ref<HTMLDivElement>
  instant?: boolean
}

export default function WallpaperPanel({
  id,
  wallpaperId,
  onWallpaperChange,
  motionPlay,
  onMotionPlayChange,
  panelRef,
  instant = false,
}: WallpaperPanelProps) {
  const { t } = useI18n()
  const showMotionToggle = isVideoWallpaper(wallpaperId)

  return (
    <div
      ref={panelRef}
      id={id}
      className={`menu-bar__dropdown menu-bar__wallpaper${instant ? ' is-instant' : ''}`}
      role="dialog"
      aria-label={t('settingsLabel')}
      tabIndex={-1}
    >
      <div className="menu-bar__wallpaper-grid" role="listbox" aria-label={t('settingsLabel')}>
        {WALLPAPERS.map((item) => {
          const selected = wallpaperId === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="option"
              aria-selected={selected}
              className={`menu-bar__wallpaper-card${selected ? ' is-on' : ''}`}
              onClick={() => onWallpaperChange(item.id)}
            >
              <span className="menu-bar__wallpaper-thumb">
                {item.videoThumb ? (
                  <video src={item.thumb} muted playsInline preload="metadata" draggable={false} />
                ) : (
                  <img src={item.thumb} alt="" draggable={false} />
                )}
                {item.motion ? (
                  <span className="menu-bar__wallpaper-play" aria-label={t('wallpaperPlayIcon')}>
                    <PlayGlyph />
                  </span>
                ) : null}
                {selected ? (
                  <span className="menu-bar__wallpaper-check" aria-label={t('wallpaperSelected')}>
                    ✓
                  </span>
                ) : null}
              </span>
              <span className="menu-bar__wallpaper-label">{t(item.labelKey)}</span>
            </button>
          )
        })}
      </div>

      {showMotionToggle ? (
        <div className="menu-bar__wallpaper-row">
          <span>{t('wallpaperMotionPlay')}</span>
          <Switch
            pressed={motionPlay}
            label={t('wallpaperMotionPlay')}
            onClick={() => onMotionPlayChange(!motionPlay)}
          />
        </div>
      ) : null}
    </div>
  )
}
