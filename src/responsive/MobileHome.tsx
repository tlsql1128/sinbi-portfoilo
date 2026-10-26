import { useMemo, useState } from 'react'
import { dockActions } from '../data/dockActions'
import { projects } from '../data/projects'
import { tools } from '../data/tools'
import { folderIconsForWallpaper } from '../components/HeroKV/folderTheme'
import {
  loadWallpaperPrefs,
  saveWallpaperPrefs,
  type WallpaperId,
} from '../components/HeroKV/wallpaper'
import TouchApps, { type TouchAppId } from './TouchApps'
import TouchStatusBar from './TouchStatusBar'
import TouchThemePicker from './TouchThemePicker'
import './mobile.css'
import './touchTheme.css'
import './touchApps.css'

type MobileHomeProps = {
  onChangeLanguage?: () => void
}

export default function MobileHome({ onChangeLanguage: _onChangeLanguage }: MobileHomeProps) {
  const [wallpaperId, setWallpaperId] = useState<WallpaperId>(() => loadWallpaperPrefs().id)
  const [app, setApp] = useState<TouchAppId>('home')
  const folders = folderIconsForWallpaper(wallpaperId)
  const featured = useMemo(() => projects.find((p) => p.featured) ?? projects[0], [])

  const setTheme = (id: WallpaperId) => {
    setWallpaperId(id)
    saveWallpaperPrefs({ ...loadWallpaperPrefs(), id })
  }

  const homeTools = tools
  const open = (next: TouchAppId) => setApp(next)

  return (
    <div className="touch-shell mobile-home" data-wallpaper={wallpaperId}>
      <div className="mobile-home__bg" aria-hidden="true" />
      <TouchStatusBar />

      <div className="mobile-home__scroll">
        <h1 className="mobile-home__brand">PORTFOLIO</h1>
        <TouchThemePicker value={wallpaperId} onChange={setTheme} />

        <div className="mobile-widgets">
          <article className="mobile-widget mobile-widget--cal">
            <p className="mobile-widget__eyebrow">CALENDAR</p>
            <p className="mobile-widget__big">
              {new Date().toLocaleDateString('en-US', { day: 'numeric' })}
            </p>
            <p className="mobile-widget__sub">
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short' })}
            </p>
          </article>
          <article className="mobile-widget mobile-widget--weather">
            <p className="mobile-widget__eyebrow">WEATHER</p>
            <p className="mobile-widget__big">—°</p>
            <p className="mobile-widget__sub">Local weather</p>
          </article>
          <article className="mobile-widget mobile-widget--today">
            <p className="mobile-widget__eyebrow">TODAY</p>
            <ul>
              <li>포트폴리오 업데이트</li>
              <li>레퍼런스 서치</li>
              <li>UI 디테일 수정</li>
            </ul>
          </article>
          <article className="mobile-widget mobile-widget--player">
            <p className="mobile-widget__eyebrow">PROJECT</p>
            <p className="mobile-widget__title">{featured?.name ?? 'Projects'}</p>
            <p className="mobile-widget__sub">{featured?.disciplines}</p>
            <button type="button" className="mobile-widget__cta" onClick={() => open('projects')}>
              Open
            </button>
          </article>
        </div>

        <div className="mobile-folders">
          <button type="button" className="mobile-folder" onClick={() => open('projects')}>
            <img src={folders.projects} alt="" draggable={false} />
            <span>Projects</span>
          </button>
          <button type="button" className="mobile-folder" onClick={() => open('about')}>
            <img src={folders.about} alt="" draggable={false} />
            <span>About Me</span>
          </button>
        </div>

        <div className="mobile-apps">
          {homeTools.map((tool) => (
            <button
              key={tool.id}
              type="button"
              className="mobile-app"
              onClick={() => open(`tool:${tool.id}`)}
            >
              <img src={tool.icon} alt="" draggable={false} />
              <span>{tool.name}</span>
            </button>
          ))}
          <button type="button" className="mobile-app" onClick={() => open('resume')}>
            <img src={dockActions.resume.icon} alt="" draggable={false} />
            <span>Resume</span>
          </button>
        </div>
      </div>

      <nav className="mobile-dock" aria-label="Dock">
        <button type="button" onClick={() => open('gallery')}>
          <img src={dockActions.images.icon} alt="" />
          <span>Gallery</span>
        </button>
        <button type="button" onClick={() => open('projects')}>
          <img src={folders.projects} alt="" />
          <span>Projects</span>
        </button>
        <button type="button" onClick={() => open('about')}>
          <img src={folders.about} alt="" />
          <span>About</span>
        </button>
        <button type="button" onClick={() => open('phone')}>
          <img src={dockActions.contact.icon} alt="" />
          <span>Phone</span>
        </button>
      </nav>

      {app !== 'home' ? (
        <div className="mobile-overlay">
          <TouchApps app={app} variant="mobile" onClose={() => setApp('home')} />
        </div>
      ) : null}
    </div>
  )
}
