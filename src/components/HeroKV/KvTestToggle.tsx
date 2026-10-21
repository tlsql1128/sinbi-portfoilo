import type { KvExperience } from './kvExperience'
import './KvTestToggle.css'

interface KvTestToggleProps {
  value: KvExperience
  onChange: (next: KvExperience) => void
}

/** DEV-only control to compare the preserved original KV with the new kv-1 / kv-2 layer. */
export default function KvTestToggle({ value, onChange }: KvTestToggleProps) {
  if (!import.meta.env.DEV) return null

  return (
    <div className="kv-test" role="group" aria-label="KV 테스트">
      <span className="kv-test__label">KV 테스트</span>
      <button
        type="button"
        className={`kv-test__btn${value === 'original' ? ' is-on' : ''}`}
        onClick={() => onChange('original')}
      >
        기존 KV
      </button>
      <button
        type="button"
        className={`kv-test__btn${value === 'new' ? ' is-on' : ''}`}
        onClick={() => onChange('new')}
      >
        신규 KV
      </button>
    </div>
  )
}
