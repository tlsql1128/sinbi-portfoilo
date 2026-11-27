import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LocateFixed, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { projects } from '../data/projects'
import { useLocationGate } from '../intro/locationGate'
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

type WeatherStatus = 'loading' | 'ready' | 'error'
type WeatherCoords = { latitude: number; longitude: number }
type WeatherSource = 'default' | 'device'

/** Shown until the user explicitly asks for their current location. */
const DEFAULT_WEATHER_COORDS: WeatherCoords = { latitude: 37.5665, longitude: 126.978 }
const DEFAULT_WEATHER_PLACE = '서울'
/**
 * Mobile weather: default region on load (no permission prompt while intro / coach run).
 * Geolocation is requested once after the coach marks finish (see locationGate),
 * and again whenever the user taps the locate button.
 */
export function MobileWeatherWidget() {
  const [status, setStatus] = useState<WeatherStatus>('loading')
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null)
  const [coords, setCoords] = useState<WeatherCoords>(DEFAULT_WEATHER_COORDS)
  const [source, setSource] = useState<WeatherSource>('default')
  const [locating, setLocating] = useState(false)
  const [locateFailed, setLocateFailed] = useState(false)

  const applyDeviceCoords = useCallback((position: GeolocationPosition) => {
    setCoords({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    })
    setSource('device')
    setLocateFailed(false)
    setLocating(false)
  }, [])

  const requestLocation = useCallback(() => {
    if (locating) return
    if (!navigator.geolocation) {
      setLocateFailed(true)
      return
    }
    setLocating(true)
    setLocateFailed(false)
    try {
      navigator.geolocation.getCurrentPosition(
        applyDeviceCoords,
        () => {
          // Denied / timeout / unavailable: keep the default region, app keeps working.
          setLocating(false)
          setLocateFailed(true)
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 },
      )
    } catch {
      setLocating(false)
      setLocateFailed(true)
    }
  }, [locating, applyDeviceCoords])

  // Intro → coach marks → location prompt: ask once, only after the coach is done.
  const locationAllowed = useLocationGate()
  const askedRef = useRef(false)
  useEffect(() => {
    if (!locationAllowed || askedRef.current) return
    askedRef.current = true
    requestLocation()
  }, [locationAllowed, requestLocation])

  // Weather fetch + hourly refresh for whichever coordinates are active.
  useEffect(() => {
    let cancelled = false
    let timer = 0
    let fetching = false
    let offsetSeconds = 0
    let loadedHour = ''

    const load = async () => {
      if (fetching) return
      fetching = true
      try {
        const next = await fetchWeather(coords.latitude, coords.longitude)
        if (cancelled) return
        offsetSeconds = next.utcOffsetSeconds
        loadedHour = locationHourKey(offsetSeconds)
        setWeather(source === 'default' ? { ...next, place: DEFAULT_WEATHER_PLACE } : next)
        setStatus('ready')
      } catch {
        if (!cancelled && !loadedHour) {
          if (source === 'device') {
            // Device lookup failed: fall back to the default region.
            setCoords(DEFAULT_WEATHER_COORDS)
            setSource('default')
            setLocateFailed(true)
          } else {
            setStatus('error')
          }
        }
      } finally {
        fetching = false
      }
    }

    void load()
    timer = window.setInterval(() => {
      if (!loadedHour) return
      if (locationHourKey(offsetSeconds) === loadedHour) return
      void load()
    }, 60_000)

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [coords, source])

  const locateButton = (
    <button
      type="button"
      className={`mw-weather__locate${source === 'device' ? ' is-on' : ''}${locateFailed ? ' is-failed' : ''}`}
      aria-label={
        locateFailed
          ? '현재 위치를 가져오지 못했어요. 다시 시도'
          : source === 'device'
            ? '현재 위치 날씨 표시 중'
            : '현재 위치 날씨 보기'
      }
      aria-busy={locating}
      disabled={locating}
      onClick={requestLocation}
    >
      <LocateFixed size={14} strokeWidth={2} aria-hidden="true" />
    </button>
  )

  if (status !== 'ready' || !weather) {
    const message = status === 'error' ? '불러오기 실패' : '확인 중…'

    return (
      <article className="mw-card mw-weather is-idle" aria-label="날씨">
        <header className="mw-weather__head">
          <p className="mw-card__label">WEATHER</p>
          {locateButton}
        </header>
        <p className="mw-weather__message">{message}</p>
      </article>
    )
  }

  const current = describeWeather(weather.code)

  return (
    <article className="mw-card mw-weather" aria-label="날씨">
      <header className="mw-weather__head">
        <p className="mw-card__label">{weather.place || 'WEATHER'}</p>
        {locateButton}
      </header>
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
