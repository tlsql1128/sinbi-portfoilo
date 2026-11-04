import { useEffect, useId, useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import type { ProjectFilter } from '../../data/projects'
import { useI18n } from '../../i18n/LanguageProvider'
import { formatMenuClock, useSeoulClock } from '../HeroKV/Clock'
import type { ModalOrigin } from '../HeroKV/types'
import type { WallpaperId } from '../HeroKV/wallpaper'
import StatusCluster from './StatusCluster'
import WallpaperPanel from './WallpaperPanel'
import './MenuBar.css'
import './WallpaperSettings.css'

const MENU_IDS = ['portfolio', 'projects', 'profile', 'shortcuts'] as const

type MenuId = (typeof MENU_IDS)[number] | 'compact'
type PanelId = MenuId | 'control'

interface MenuItem {
  id: string
  label: string
  disabled?: boolean
  href?: string
  onSelect?: (origin: ModalOrigin) => void
}

interface MenuGroup {
  id: Exclude<MenuId, 'compact'>
  label: string
  items: MenuItem[]
}

export interface MenuBarProps {
  overlay?: boolean
  onContact?: (origin: ModalOrigin) => void
  onResume?: (origin: ModalOrigin) => void
  onOpenAbout?: (origin: ModalOrigin) => void
  onOpenProjects?: (category: ProjectFilter, origin: ModalOrigin) => void
  onHome?: () => void
  onChangeLanguage?: () => void
  onReplayIntro?: () => void
  onOpenGuide?: () => void
  wallpaperId?: WallpaperId
  onWallpaperChange?: (id: WallpaperId) => void
  motionPlay?: boolean
  onMotionPlayChange?: (next: boolean) => void
}

function AppleLogo() {
  return (
    <svg className="menu-bar__logo" viewBox="0 0 16 16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M11.18 8.42c.02-1.62 1.32-2.4 1.38-2.44-.76-1.1-1.94-1.25-2.36-1.27-1-.1-1.96.59-2.47.59-.52 0-1.3-.58-2.15-.56-.1 0-1.22.16-2.1.94-1.1 1.9-.28 4.7.78 6.24.52.76 1.14 1.6 1.96 1.57.78-.03 1.08-.5 2.02-.5.94 0 1.2.5 2.04.48.84-.01 1.38-.76 1.9-1.52.6-.86.84-1.7.86-1.74-.02-.01-1.64-.63-1.66-2.49ZM9.72 3.72c.42-.52.7-1.24.62-1.96-.6.03-1.34.4-1.78.92-.38.46-.72 1.2-.63 1.9.68.05 1.36-.34 1.79-.86Z"
      />
    </svg>
  )
}

function originFrom(event: MouseEvent<HTMLButtonElement>): ModalOrigin {
  const rect = event.currentTarget.getBoundingClientRect()
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  }
}

function enabledItems(menu: HTMLElement) {
  return [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')]
}

export default function MenuBar({
  overlay = false,
  onContact,
  onResume,
  onOpenAbout,
  onOpenProjects,
  onHome,
  onChangeLanguage,
  onReplayIntro,
  onOpenGuide,
  wallpaperId = 'flower',
  onWallpaperChange,
  motionPlay = true,
  onMotionPlayChange,
}: MenuBarProps) {
  const { t } = useI18n()
  const now = useSeoulClock()
  const clock = formatMenuClock(now)
  const [openId, setOpenId] = useState<PanelId | null>(null)
  const rootRef = useRef<HTMLElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRefs = useRef<Partial<Record<MenuId, HTMLButtonElement | null>>>({})
  const focusOnOpenRef = useRef(false)
  const instantOpenRef = useRef(false)
  const switchedByHoverRef = useRef<PanelId | null>(null)
  const switchedAtRef = useRef(0)
  const openIdRef = useRef<PanelId | null>(null)
  const baseId = useId()
  openIdRef.current = openId

  const projectItem = (id: string, label: string, category: ProjectFilter): MenuItem => ({
    id,
    label,
    disabled: !onOpenProjects,
    onSelect: onOpenProjects ? (origin) => onOpenProjects(category, origin) : undefined,
  })

  const groups: MenuGroup[] = [
    {
      id: 'portfolio',
      label: t('menuPortfolio'),
      items: [
        {
          id: 'intro',
          label: t('itemIntro'),
          disabled: !onOpenGuide,
          onSelect: onOpenGuide ? () => onOpenGuide() : undefined,
        },
        {
          id: 'contact',
          label: t('itemContact'),
          disabled: !onContact,
          onSelect: onContact,
        },
      ],
    },
    {
      id: 'projects',
      label: t('menuProjects'),
      items: [
        projectItem('all', t('itemAllProjects'), 'all'),
        projectItem('website', t('itemWebsite'), 'website'),
        projectItem('landing', t('itemLanding'), 'landing'),
        projectItem('detail', t('itemDetail'), 'detail'),
        projectItem('team', t('itemTeam'), 'team'),
      ],
    },
    {
      id: 'profile',
      label: t('menuProfile'),
      items: [
        {
          id: 'about',
          label: t('itemAbout'),
          disabled: !onOpenAbout,
          onSelect: onOpenAbout,
        },
        ...(onResume
          ? [
              {
                id: 'resume',
                label: t('itemResume'),
                onSelect: onResume,
              },
            ]
          : []),
      ],
    },
    {
      id: 'shortcuts',
      label: t('menuShortcuts'),
      items: [
        { id: 'home', label: t('itemHome'), disabled: !onHome, onSelect: onHome ? () => onHome() : undefined },
        ...(onChangeLanguage
          ? [{ id: 'language', label: t('itemChangeLanguage'), onSelect: () => onChangeLanguage() }]
          : []),
        ...(onReplayIntro
          ? [{ id: 'replay', label: t('itemReplayIntro'), onSelect: () => onReplayIntro() }]
          : []),
      ],
    },
  ]

  useEffect(() => {
    if (!openId) return

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        switchedByHoverRef.current = null
        setOpenId(null)
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        const trigger = rootRef.current?.querySelector<HTMLButtonElement>(
          `[aria-controls="${baseId}-${openId}"]`,
        )
        switchedByHoverRef.current = null
        setOpenId(null)
        trigger?.focus()
        return
      }

      const menu = menuRef.current
      if (!menu) return
      const items = enabledItems(menu)
      if (!items.length) return
      const index = items.indexOf(document.activeElement as HTMLButtonElement)

      if (event.key === 'ArrowDown') {
        event.preventDefault()
        items[(index + 1 + items.length) % items.length]?.focus()
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        items[(index - 1 + items.length) % items.length]?.focus()
      } else if (event.key === 'Home') {
        event.preventDefault()
        items[0]?.focus()
      } else if (event.key === 'End') {
        event.preventDefault()
        items[items.length - 1]?.focus()
      } else if (
        (event.key === 'ArrowRight' || event.key === 'ArrowLeft') &&
        (MENU_IDS as readonly string[]).includes(openId)
      ) {
        event.preventDefault()
        const current = MENU_IDS.indexOf(openId as (typeof MENU_IDS)[number])
        if (current < 0) return
        const direction = event.key === 'ArrowRight' ? 1 : -1
        const next = MENU_IDS[(current + direction + MENU_IDS.length) % MENU_IDS.length]
        focusOnOpenRef.current = true
        instantOpenRef.current = false
        setOpenId(next)
      }
    }

    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown, true)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown, true)
    }
  }, [baseId, openId])

  useEffect(() => {
    if (!openId || !focusOnOpenRef.current) return
    focusOnOpenRef.current = false
    const frame = window.requestAnimationFrame(() => {
      const panel = menuRef.current
      const first = panel ? enabledItems(panel)[0] : undefined
      ;(first ?? panel)?.focus()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [openId])

  const openFromClick = (id: PanelId) => {
    const arrivedByHover =
      switchedByHoverRef.current === id && performance.now() - switchedAtRef.current < 400
    switchedByHoverRef.current = null
    if (arrivedByHover) return
    focusOnOpenRef.current = true
    instantOpenRef.current = false
    setOpenId((current) => (current === id ? null : id))
  }

  const hoverMenu = (id: Exclude<MenuId, 'compact'>, event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType !== 'mouse') return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const current = openIdRef.current
    if (current == null || !(MENU_IDS as readonly string[]).includes(current) || current === id) {
      if (current === id) switchedByHoverRef.current = null
      return
    }
    focusOnOpenRef.current = false
    instantOpenRef.current = true
    switchedByHoverRef.current = id
    switchedAtRef.current = performance.now()
    setOpenId(id)
  }

  const selectItem = (item: MenuItem, event: MouseEvent<HTMLButtonElement>) => {
    if (item.disabled || !item.onSelect) return
    item.onSelect(originFrom(event))
    setOpenId(null)
  }

  const renderItems = (items: MenuItem[]) =>
    items.map((item) =>
      item.href ? (
        <a
          key={item.id}
          role="menuitem"
          className="menu-bar__option"
          href={item.href}
          tabIndex={-1}
          onClick={() => setOpenId(null)}
        >
          {item.label}
        </a>
      ) : (
        <button
          key={item.id}
          type="button"
          role="menuitem"
          className="menu-bar__option"
          aria-disabled={item.disabled || undefined}
          tabIndex={-1}
          onClick={(event) => selectItem(item, event)}
        >
          {item.label}
        </button>
      ),
    )

  const renderPanel = (id: MenuId, label: string, content: ReactNode) =>
    openId === id ? (
      <div
        ref={menuRef}
        id={`${baseId}-${id}`}
        className={`menu-bar__dropdown${instantOpenRef.current ? ' is-instant' : ''}`}
        role="menu"
        aria-label={label}
      >
        {content}
      </div>
    ) : null

  return (
    <header
      ref={rootRef}
      className={`menu-bar${overlay ? ' menu-bar--overlay' : ''}`}
      role="banner"
    >
      <div className="menu-bar__left">
        <button
          type="button"
          className="menu-bar__logo-btn"
          aria-label={t('itemHome')}
          onClick={() => {
            setOpenId(null)
            onHome?.()
          }}
        >
          <AppleLogo />
        </button>
        <nav className="menu-bar__nav" aria-label={t('menuCompact')}>
          {groups.map((group) => {
            const expanded = openId === group.id
            return (
              <div key={group.id} className="menu-bar__slot">
                <button
                  ref={(node) => {
                    triggerRefs.current[group.id] = node
                  }}
                  type="button"
                  className="menu-bar__trigger"
                  aria-haspopup="menu"
                  aria-expanded={expanded}
                  aria-controls={`${baseId}-${group.id}`}
                  onClick={() => openFromClick(group.id)}
                  onPointerEnter={(event) => hoverMenu(group.id, event)}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault()
                      focusOnOpenRef.current = true
                      instantOpenRef.current = false
                      setOpenId(group.id)
                      return
                    }
                    if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) {
                      event.preventDefault()
                      switchedByHoverRef.current = null
                      openFromClick(group.id)
                    }
                  }}
                  onKeyUp={(event) => {
                    if (event.key === ' ') event.preventDefault()
                  }}
                >
                  {group.label}
                </button>
                {renderPanel(group.id, group.label, renderItems(group.items))}
              </div>
            )
          })}

          <div className="menu-bar__slot">
            <button
              type="button"
              className="menu-bar__trigger"
              aria-haspopup="dialog"
              aria-expanded={openId === 'control'}
              aria-controls={`${baseId}-control`}
              onClick={() => openFromClick('control')}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown') {
                  event.preventDefault()
                  focusOnOpenRef.current = true
                  instantOpenRef.current = false
                  setOpenId('control')
                  return
                }
                if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) {
                  event.preventDefault()
                  switchedByHoverRef.current = null
                  openFromClick('control')
                }
              }}
              onKeyUp={(event) => {
                if (event.key === ' ') event.preventDefault()
              }}
            >
              {t('settingsLabel')}
            </button>
            {openId === 'control' ? (
              <WallpaperPanel
                id={`${baseId}-control`}
                panelRef={menuRef}
                instant={instantOpenRef.current}
                wallpaperId={wallpaperId}
                onWallpaperChange={onWallpaperChange ?? (() => undefined)}
                motionPlay={motionPlay}
                onMotionPlayChange={onMotionPlayChange ?? (() => undefined)}
              />
            ) : null}
          </div>
        </nav>

        <div className="menu-bar__compact">
          <button
            ref={(node) => {
              triggerRefs.current.compact = node
            }}
            type="button"
            className="menu-bar__trigger"
            aria-haspopup="menu"
            aria-expanded={openId === 'compact'}
            aria-controls={`${baseId}-compact`}
            onClick={() => openFromClick('compact')}
          >
            {t('menuCompact')}
          </button>
          {renderPanel(
            'compact',
            t('menuCompact'),
            <>
              {groups.map((group) => (
                <div key={group.id} className="menu-bar__group" role="group" aria-label={group.label}>
                  <p className="menu-bar__group-label">{group.label}</p>
                  {renderItems(group.items)}
                </div>
              ))}
              <div className="menu-bar__group" role="group" aria-label={t('settingsLabel')}>
                <p className="menu-bar__group-label">{t('settingsLabel')}</p>
                <button
                  type="button"
                  role="menuitem"
                  className="menu-bar__option"
                  tabIndex={-1}
                  onClick={() => {
                    focusOnOpenRef.current = true
                    instantOpenRef.current = false
                    setOpenId('control')
                  }}
                >
                  {t('wallpaperTitle')}
                </button>
              </div>
            </>,
          )}
          {openId === 'control' ? (
            <WallpaperPanel
              id={`${baseId}-control`}
              panelRef={menuRef}
              instant={instantOpenRef.current}
              wallpaperId={wallpaperId}
              onWallpaperChange={onWallpaperChange ?? (() => undefined)}
              motionPlay={motionPlay}
              onMotionPlayChange={onMotionPlayChange ?? (() => undefined)}
            />
          ) : null}
        </div>
      </div>

      <StatusCluster clockLabel={clock.label} clockDateTime={clock.dateTime} />
    </header>
  )
}
