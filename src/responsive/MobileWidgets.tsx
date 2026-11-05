import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { projects } from '../data/projects'
import {
  describeWeather,
  fetchWeather,
  formatTemp,
  locationHourKey,
  type WeatherKind,
  type WeatherSnapshot,
} from '../components/HeroKV/weather'

const PROJECT_DURATION = 4000

const TODAY_MEMOS = [
  { text: '포트폴리오 업데이트', done: true },
  { text: '레퍼런스 서치', done: false },
  { text: 'UI 디테일 수정', done: false },
  { text: '프로젝트 정리', done: false },
] as const

const WEEK_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const
const WEEKDAY_FULL = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const
const MONTH_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

function buildMonthCells(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const daysInPrev = new Date(year, month, 0).getDate()
  const cells: { day: number; inMonth: boolean; date: Date }[] = []

  for (let i = firstDay - 1; i >= 0; i -= 1) {
    const day = daysInPrev - i
    cells.push({ day, inMonth: false, date: new Date(year, month - 1, day) })
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, inMonth: true, date: new Date(year, month, day) })
  }
  const trailing = (7 - (cells.length % 7)) % 7
  for (let day = 1; day <= trailing; day += 1) {
    cells.push({ day, inMonth: false, date: new Date(year, month + 1, day) })
  }
  return cells
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function formatClock(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

function WeatherGlyph({ kind }: { kind: WeatherKind }) {
  if (kind === 'cloud' || kind === 'fog') {
    return (
      <svg className="mw-weather__glyph" viewBox="0 0 16 16" aria-hidden="true">
        <path
          fill="currentColor"
          d="M5.2 12.2h6.1a2.4 2.4 0 0 0 .2-4.8 3.2 3.2 0 0 0-6.1-.7 2.2 2.2 0 0 0-.2 5.5Z"
        />
      </svg>
    )
  }
  if (kind === 'partly') {
    return (
      <svg className="mw-weather__glyph" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="6.2" cy="5.4" r="2.1" fill="currentColor" />
        <path
          fill="currentColor"
          d="M6.4 13h5.4a2.1 2.1 0 0 0 .2-4.2 2.7 2.7 0 0 0-5.2-.4 1.9 1.9 0 0 0-.4 4.6Z"
        />
      </svg>
    )
  }
  if (kind === 'rain' || kind === 'storm') {
    return (
      <svg className="mw-weather__glyph" viewBox="0 0 16 16" aria-hidden="true">
        <path
          fill="currentColor"
          d="M4.8 9.2h6.4a2.3 2.3 0 0 0 .2-4.6 3 3 0 0 0-5.8-.6 2.1 2.1 0 0 0-.8 5.2Z"
        />
        <path
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
          d={kind === 'storm' ? 'M8 10.2 6.8 13' : 'M6.2 10.6 5.4 13M9.4 10.6 8.6 13'}
        />
      </svg>
    )
  }
  if (kind === 'snow') {
    return (
      <svg className="mw-weather__glyph" viewBox="0 0 16 16" aria-hidden="true">
        <path
          fill="currentColor"
          d="M4.8 8.4h6.4a2.3 2.3 0 0 0 .2-4.6 3 3 0 0 0-5.8-.6 2.1 2.1 0 0 0-.8 5.2Z"
        />
      </svg>
    )
  }
  return (
    <svg className="mw-weather__glyph" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="3.2" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d="M8 1.4v1.8M8 12.8v1.8M1.4 8h1.8M12.8 8h1.8M3.2 3.2l1.3 1.3M11.5 11.5l1.3 1.3M3.2 12.8l1.3-1.3M11.5 4.5l1.3-1.3" />
      </g>
    </svg>
  )
}

export function MobileCalendarWidget() {
  const today = useMemo(() => new Date(), [])
  const year = today.getFullYear()
  const month = today.getMonth()
  const cells = useMemo(() => buildMonthCells(year, month), [year, month])

  return (
    <article className="mw-card mw-calendar" aria-label="달력">
      <div className="mw-calendar__hero">
        <p className="mw-calendar__weekday">{WEEKDAY_FULL[today.getDay()]}</p>
        <p className="mw-calendar__date">{today.getDate()}</p>
      </div>
      <div className="mw-calendar__month">
        <p className="mw-calendar__month-title">
          {MONTH_EN[month]} {year}
        </p>
        <div className="mw-calendar__week" aria-hidden="true">
          {WEEK_SHORT.map((day, index) => (
            <span key={`${day}-${index}`}>{day}</span>
          ))}
        </div>
        <div className="mw-calendar__grid" role="grid">
          {cells.map((cell) => {
            const isToday = isSameDay(cell.date, today)
            return (
              <span
                key={cell.date.toISOString()}
                className={[
                  'mw-calendar__day',
                  cell.inMonth ? '' : 'is-out',
                  isToday ? 'is-today' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-current={isToday ? 'date' : undefined}
              >
                {cell.day}
              </span>
            )
          })}
        </div>
      </div>
    </article>
  )
}

export function MobileTodoWidget() {
  const visible = TODAY_MEMOS.slice(0, 4)

  return (
    <article className="mw-card mw-todo" aria-label="오늘 할 일">
      <header className="mw-todo__head">
        <p className="mw-card__label">TO-DO</p>
      </header>
      <ul className="mw-todo__list">
        {visible.map((memo) => (
          <li key={memo.text} className={memo.done ? 'is-done' : undefined}>
            <span className={`mw-todo__check${memo.done ? ' is-on' : ''}`} aria-hidden="true">
              {memo.done ? '✓' : ''}
            </span>
            <span>{memo.text}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}

type WeatherStatus = 'loading' | 'ready' | 'denied' | 'error'

export function MobileWeatherWidget() {
  const [status, setStatus] = useState<WeatherStatus>('loading')
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null)

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus('denied')
      return
    }

    let cancelled = false
    let timer = 0
    let fetching = false
    let coords: { latitude: number; longitude: number } | null = null
    let offsetSeconds = 0
    let loadedHour = ''

    const load = async () => {
      if (!coords || fetching) return
      fetching = true
      try {
        const next = await fetchWeather(coords.latitude, coords.longitude)
        if (cancelled) return
        offsetSeconds = next.utcOffsetSeconds
        loadedHour = locationHourKey(offsetSeconds)
        setWeather(next)
        setStatus('ready')
      } catch {
        if (!cancelled && !loadedHour) setStatus('error')
      } finally {
        fetching = false
      }
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (cancelled) return
        coords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }
        void load()
        timer = window.setInterval(() => {
          if (!loadedHour) return
          if (locationHourKey(offsetSeconds) === loadedHour) return
          void load()
        }, 60_000)
      },
      () => {
        if (!cancelled) setStatus('denied')
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 },
    )

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [])

  if (status !== 'ready' || !weather) {
    const message =
      status === 'denied'
        ? '위치 권한 필요'
        : status === 'error'
          ? '불러오기 실패'
          : '확인 중…'

    return (
      <article className="mw-card mw-weather is-idle" aria-label="날씨">
        <p className="mw-card__label">WEATHER</p>
        <p className="mw-weather__message">{message}</p>
      </article>
    )
  }

  const current = describeWeather(weather.code)

  return (
    <article className="mw-card mw-weather" aria-label="날씨">
      <p className="mw-card__label">{weather.place || 'WEATHER'}</p>
      <div className="mw-weather__body">
        <div className="mw-weather__main">
          <WeatherGlyph kind={current.kind} />
          <p className="mw-weather__temp">{formatTemp(weather.temp)}</p>
        </div>
        <p className="mw-weather__status">{current.label}</p>
        <p className="mw-weather__range">
          H {formatTemp(weather.high)} · L {formatTemp(weather.low)}
        </p>
      </div>
    </article>
  )
}

type MobileMusicWidgetProps = {
  onOpenProjects: () => void
}

/** Mobile music player playlist — Poppi, 청연, Sentinel, Wash Factory only. */
const MUSIC_PROJECT_IDS = ['poppi', 'cheongyeon', 'sentinel', 'washfactory'] as const

export function MobileMusicWidget({ onOpenProjects }: MobileMusicWidgetProps) {
  const list = useMemo(
    () =>
      MUSIC_PROJECT_IDS.map((id) => projects.find((project) => project.id === id)).filter(
        (project): project is (typeof projects)[number] => Boolean(project),
      ),
    [],
  )
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches && list.length > 1,
  )
  const [elapsedMs, setElapsedMs] = useState(0)
  const playingRef = useRef(playing)
  const indexRef = useRef(index)
  const elapsedRef = useRef(0)
  const startRef = useRef<number | null>(null)
  const fillRef = useRef<HTMLSpanElement>(null)

  playingRef.current = playing
  indexRef.current = index

  const project = list[index]
  const art = project?.image ?? project?.heroMockup ?? ''

  useEffect(() => {
    if (!playing || list.length < 2) return
    let frame = 0
    const tick = (now: number) => {
      if (!playingRef.current) return
      if (startRef.current == null) startRef.current = now
      const elapsed = elapsedRef.current + (now - startRef.current)
      if (elapsed < PROJECT_DURATION) {
        fillRef.current?.style.setProperty('transform', `scaleX(${elapsed / PROJECT_DURATION})`)
        setElapsedMs(elapsed)
        frame = window.requestAnimationFrame(tick)
        return
      }
      elapsedRef.current = 0
      startRef.current = now
      fillRef.current?.style.setProperty('transform', 'scaleX(0)')
      setElapsedMs(0)
      setIndex((current) => (current + 1) % list.length)
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [playing, index, list.length])

  if (!project) return null

  const pause = () => {
    if (startRef.current != null) {
      elapsedRef.current += performance.now() - startRef.current
      startRef.current = null
    }
    setElapsedMs(elapsedRef.current)
    setPlaying(false)
  }

  const play = () => {
    if (list.length < 2) return
    startRef.current = null
    setPlaying(true)
  }

  const go = (direction: -1 | 1) => {
    if (list.length < 2) return
    elapsedRef.current = 0
    startRef.current = null
    fillRef.current?.style.setProperty('transform', 'scaleX(0)')
    setElapsedMs(0)
    setIndex((current) => (current + direction + list.length) % list.length)
  }

  const remaining = Math.max(0, PROJECT_DURATION - elapsedMs)

  return (
    <article className="mw-card mw-music" aria-label="프로젝트 플레이어">
      <button
        type="button"
        className="mw-music__art"
        onClick={onOpenProjects}
        aria-label={`${project.name} 프로젝트 열기`}
      >
        {art ? <img src={art} alt="" draggable={false} /> : <span className="mw-music__art-fallback" />}
      </button>

      <div className="mw-music__panel">
        <div className="mw-music__meta">
          <p className="mw-music__title">{project.name}</p>
          <p className="mw-music__artist">{project.disciplines || project.category}</p>
        </div>

        <div className="mw-music__controls">
          <button type="button" aria-label="이전 프로젝트" onClick={() => go(-1)}>
            <SkipBack size={18} strokeWidth={1.9} />
          </button>
          <button
            type="button"
            className="mw-music__play"
            aria-label={playing ? '일시정지' : '재생'}
            onClick={playing ? pause : play}
          >
            {playing ? <Pause size={20} strokeWidth={1.9} /> : <Play size={20} strokeWidth={1.9} />}
          </button>
          <button type="button" aria-label="다음 프로젝트" onClick={() => go(1)}>
            <SkipForward size={18} strokeWidth={1.9} />
          </button>
        </div>

        <div className="mw-music__progress">
          <div className="mw-music__track" aria-hidden="true">
            <span ref={fillRef} />
          </div>
          <div className="mw-music__times">
            <span>{formatClock(elapsedMs)}</span>
            <span>-{formatClock(remaining)}</span>
          </div>
        </div>
      </div>
    </article>
  )
}
