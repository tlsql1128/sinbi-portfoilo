import type { WallpaperId } from '../components/HeroKV/wallpaper'

/** Tablet-only themes — Flow (ribbon) excluded. PC wallpaper list unchanged. */
export const TABLET_THEME_ORDER: WallpaperId[] = ['classic', 'motion', 'flower']

export const TABLET_THEME_LABELS: Record<WallpaperId, string> = {
  classic: 'Objet',
  ribbon: 'Flow',
  motion: 'Wave',
  flower: 'Flower',
}

/** Map PC-stored Flow (unsupported on tablet) onto Flower in-session without writing prefs. */
export function resolveTabletWallpaperId(id: WallpaperId): WallpaperId {
  return id === 'ribbon' ? 'flower' : id
}

export function nextTabletWallpaper(id: WallpaperId): WallpaperId {
  const safe = resolveTabletWallpaperId(id)
  const index = Math.max(0, TABLET_THEME_ORDER.indexOf(safe))
  return TABLET_THEME_ORDER[(index + 1) % TABLET_THEME_ORDER.length]
}

export function prevTabletWallpaper(id: WallpaperId): WallpaperId {
  const safe = resolveTabletWallpaperId(id)
  const index = Math.max(0, TABLET_THEME_ORDER.indexOf(safe))
  return TABLET_THEME_ORDER[(index - 1 + TABLET_THEME_ORDER.length) % TABLET_THEME_ORDER.length]
}

type TabletThemeModeUiProps = {
  wallpaperId: WallpaperId
  onConfirm: () => void
}

/** Overlay chrome while tablet theme mode is active — no modal / no header. */
export default function TabletThemeModeUi({ wallpaperId, onConfirm }: TabletThemeModeUiProps) {
  const safeId = resolveTabletWallpaperId(wallpaperId)
  const index = Math.max(0, TABLET_THEME_ORDER.indexOf(safeId))

  return (
    <div className="tablet-theme-mode" role="dialog" aria-label="테마 변경">
      <p className="tablet-theme-mode__hint">좌우로 밀어 테마를 바꿔 보세요</p>
      <p className="tablet-theme-mode__name">{TABLET_THEME_LABELS[safeId]}</p>
      <div className="tablet-theme-mode__dots" aria-hidden="true">
        {TABLET_THEME_ORDER.map((id, i) => (
          <span key={id} className={`tablet-theme-mode__dot${i === index ? ' is-on' : ''}`} />
        ))}
      </div>
      <button
        type="button"
        className="coach__btn coach__btn--next tablet-theme-mode__done"
        aria-label="테마 선택 완료"
        onClick={onConfirm}
      >
        <span aria-hidden="true">✓</span>
      </button>
    </div>
  )
}
