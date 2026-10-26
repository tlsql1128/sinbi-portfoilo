import type { WallpaperId } from '../components/HeroKV/wallpaper'

const THEMES: { id: WallpaperId; label: string }[] = [
  { id: 'classic', label: 'Objet' },
  { id: 'ribbon', label: 'Flow' },
  { id: 'motion', label: 'Wave' },
  { id: 'flower', label: 'Flower' },
]

type TouchThemePickerProps = {
  value: WallpaperId
  onChange: (id: WallpaperId) => void
}

export default function TouchThemePicker({ value, onChange }: TouchThemePickerProps) {
  return (
    <div className="touch-theme" role="group" aria-label="Theme">
      {THEMES.map((theme) => (
        <button
          key={theme.id}
          type="button"
          className={`touch-theme__btn${value === theme.id ? ' is-on' : ''}`}
          onClick={() => onChange(theme.id)}
        >
          {theme.label}
        </button>
      ))}
    </div>
  )
}
