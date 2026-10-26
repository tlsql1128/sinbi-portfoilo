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
import './tablet.css'
import './touchTheme.css'
import './touchApps.css'

type TabletHomeProps = {
  onChangeLanguage?: () => void
}

export default function TabletHome({ onChangeLanguage: _onChangeLanguage }: TabletHomeProps) {
  const [wallpaperId, setWallpaperId] = useState<WallpaperId>(() => loadWallpaperPrefs().id)
  const [app, setApp] = useState<TouchAppId>('home')
  const folders = folderIconsForWallpaper(wallpaperId)
  const featured = useMemo(() => projects.find((p) => p.featured) ?? projects[0], [])

  const setTheme = (id: WallpaperId) => {
    setWallpaperId(id)
    saveWallpaperPrefs({ ...loadWallpaperPrefs(), id })
  }

  const open = (next: TouchAppId) => setApp(next)

  return (
    <div className="touch-shell tablet-home" data-wallpaper={wallpaperId}>
      <div className="tablet-home__bg" aria-hidden="true" />
      <TouchStatusBar />

      <div className="tablet-home__scroll">
        <h1 className="tablet-home__brand">PORTFOLIO</h1>
        <TouchThemePicker value={wallpaperId} onChange={setTheme} />

        <div className="tablet-widgets">
          <article className="tablet-widget">
            <p className="tablet-widget__eyebrow">CALENDAR</p>
            <p className="tablet-widget__big">
              {new Date().toLocaleDateString('en-US', { day: 'numeric' })}
            </p>
            <p className="tablet-widget__sub">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long' })}
            </p>
          </article>
          <article className="tablet-widget">
            <p className="tablet-widget__eyebrow">WEATHER</p>
            <p className="tablet-widget__big">—°</p>
            <p className="tablet-widget__sub">Local weather</p>
          </article>
          <article className="tablet-widget tablet-widget--today">
            <p className="tablet-widget__eyebrow">TODAY</p>
            <ul>
              <li>포트폴리오 업데이트</li>
              <li>레퍼런스 서치</li>
              <li>UI 디테일 수정</li>
              <li>프로젝트 정리</li>
            </ul>
          </article>
          <article className="tablet-widget tablet-widget--player">
            <p className="tablet-widget__eyebrow">PROJECT PLAYER</p>
            <div className="tablet-player">
              <div>
                <p className="tablet-widget__title">{featured?.name}</p>
                <p className="tablet-widget__sub">{featured?.disciplines}</p>
              </div>
              <button type="button" onClick={() => open('projects')}>
                Open Projects
              </button>
            </div>
          </article>
        </div>

        <div className="tablet-apps">
          <button type="button" className="tablet-app" onClick={() => open('projects')}>
            <img src={folders.projects} alt="" />
            <span>Projects</span>
          </button>
          <button type="button" className="tablet-app" onClick={() => open('about')}>
            <img src={folders.about} alt="" />
            <span>About Me</span>
          </button>
          {tools.map((tool) => (
            <button key={tool.id} type="button" className="tablet-app" onClick={() => open(`tool:${tool.id}`)}>
              <img src={tool.icon} alt="" />
              <span>{tool.name}</span>
            </button>
          ))}
          <button type="button" className="tablet-app" onClick={() => open('resume')}>
            <img src={dockActions.resume.icon} alt="" />
            <span>Resume</span>
          </button>
        </div>
      </div>

      <nav className="tablet-dock" aria-label="Dock">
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
          <span>About Me</span>
        </button>
        <button type="button" onClick={() => open('phone')}>
          <img src={dockActions.contact.icon} alt="" />
          <span>Phone</span>
        </button>
        <button type="button" onClick={() => open('resume')}>
          <img src={dockActions.resume.icon} alt="" />
          <span>Resume</span>
        </button>
      </nav>

      {app !== 'home' ? (
        <div className="tablet-overlay">
          <TouchApps app={app} variant="tablet" onClose={() => setApp('home')} />
        </div>
      ) : null}
    </div>
  )
}
