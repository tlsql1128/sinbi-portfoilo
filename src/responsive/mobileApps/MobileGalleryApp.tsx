import { useMemo, useState } from 'react'
import { MoreHorizontal, Play, Search } from 'lucide-react'
import {
  filterGalleryByProject,
  filterGalleryItems,
  galleryItemLabel,
  galleryItems,
  type GalleryFilter,
  type GalleryItem,
} from '../../data/gallery'
import {
  GALLERY_PROJECT_OPTIONS,
  GALLERY_PROJECTS,
  type GalleryProjectId,
} from '../../data/galleryProjects'
import GalleryVideoThumb from '../../components/HeroKV/GalleryVideoThumb'
import MobileAppShell from './MobileAppShell'
import MobileMediaViewer from './MobileMediaViewer'

type TabId = 'library' | 'collections'
type View = { kind: 'home' } | { kind: 'album'; project: GalleryProjectId }

type MobileGalleryAppProps = {
  onClose: () => void
}

function projectCover(items: GalleryItem[]) {
  const image = items.find((item) => item.type === 'image')
  return image?.thumbnail || image?.src || items[0]?.thumbnail || items[0]?.src || ''
}

function countLabel(items: GalleryItem[]) {
  const photos = items.filter((item) => item.type === 'image').length
  const videos = items.filter((item) => item.type === 'video').length
  const parts: string[] = []
  if (photos) parts.push(`사진 ${photos}`)
  if (videos) parts.push(`동영상 ${videos}`)
  return parts.join(' · ') || '0장'
}

export default function MobileGalleryApp({ onClose }: MobileGalleryAppProps) {
  const [tab, setTab] = useState<TabId>('collections')
  const [view, setView] = useState<View>({ kind: 'home' })
  const [type, setType] = useState<GalleryFilter>('all')
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)

  const albums = useMemo(() => {
    return GALLERY_PROJECT_OPTIONS.map((project) => {
      const items = filterGalleryByProject(galleryItems, project.id)
      return {
        project,
        items,
        cover: projectCover(items),
        count: items.length,
      }
    }).filter((album) => album.count > 0)
  }, [])

  const albumItems = useMemo(() => {
    if (view.kind !== 'album') return [] as GalleryItem[]
    let list = filterGalleryByProject(galleryItems, view.project)
    list = filterGalleryItems(list, type)
    const q = query.trim().toLowerCase()
    if (q) list = list.filter((item) => `${item.title} ${item.projectName}`.toLowerCase().includes(q))
    return list
  }, [view, type, query])

  const libraryItems = useMemo(() => {
    let list = filterGalleryItems(galleryItems, type)
    const q = query.trim().toLowerCase()
    if (q) list = list.filter((item) => `${item.title} ${item.projectName}`.toLowerCase().includes(q))
    return list
  }, [type, query])

  const viewerList = view.kind === 'album' ? albumItems : libraryItems
  const activeIndex = activeId ? viewerList.findIndex((item) => item.id === activeId) : -1
  const active = activeIndex >= 0 ? viewerList[activeIndex] : null

  const footer = (
    <nav className="mo-tabbar" aria-label="사진 탭">
      <button
        type="button"
        className={tab === 'library' ? 'is-on' : ''}
        onClick={() => {
          setTab('library')
          setView({ kind: 'home' })
        }}
      >
        <span className="mo-tabbar__glyph" aria-hidden="true">
          ▦
        </span>
        <span>보관함</span>
      </button>
      <button
        type="button"
        className={tab === 'collections' ? 'is-on' : ''}
        onClick={() => {
          setTab('collections')
          setView({ kind: 'home' })
        }}
      >
        <span className="mo-tabbar__glyph" aria-hidden="true">
          ◇
        </span>
        <span>모음</span>
      </button>
    </nav>
  )

  if (view.kind === 'album') {
    const meta = GALLERY_PROJECTS[view.project]
    return (
      <>
        <MobileAppShell
          title={meta.name}
          onClose={onClose}
          onBack={() => setView({ kind: 'home' })}
          backLabel="모음"
          footer={footer}
          subheader={
            <>
              <p className="mo-gallery__album-count">{countLabel(filterGalleryByProject(galleryItems, view.project))}</p>
              <div className="mo-segment" role="tablist" aria-label="미디어 유형">
                {(
                  [
                    ['all', '전체'],
                    ['images', '사진'],
                    ['videos', '동영상'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={type === id ? 'is-on' : ''}
                    onClick={() => setType(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          }
        >
          <div className="mo-photo-grid">
            {albumItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="mo-photo-grid__cell"
                onClick={() => setActiveId(item.id)}
              >
                {item.type === 'video' ? (
                  <GalleryVideoThumb src={item.src} poster={item.thumbnail || undefined} />
                ) : (
                  <img src={item.thumbnail || item.src} alt="" loading="lazy" />
                )}
                {item.type === 'video' ? (
                  <span className="mo-photo-grid__play">
                    <Play size={11} fill="currentColor" strokeWidth={0} />
                  </span>
                ) : null}
              </button>
            ))}
          </div>
          {!albumItems.length ? <p className="mo-empty">항목이 없습니다.</p> : null}
        </MobileAppShell>
        {active ? (
          <MobileMediaViewer
            src={active.src}
            alt={galleryItemLabel(active, activeIndex + 1)}
            type={active.type === 'video' ? 'video' : 'image'}
            poster={active.thumbnail || undefined}
            counter={`${activeIndex + 1} / ${viewerList.length}`}
            onClose={() => setActiveId(null)}
            onPrev={() =>
              setActiveId(viewerList[(activeIndex - 1 + viewerList.length) % viewerList.length].id)
            }
            onNext={() => setActiveId(viewerList[(activeIndex + 1) % viewerList.length].id)}
          />
        ) : null}
      </>
    )
  }

  return (
    <>
      <MobileAppShell
        title={tab === 'collections' ? '모음' : '보관함'}
        largeTitle
        onClose={onClose}
        footer={footer}
        trailing={
          <div className="mo-app__trailing-group">
            <button
              type="button"
              className="mo-icon-btn"
              aria-label="검색"
              onClick={() => setSearchOpen((value) => !value)}
            >
              <Search size={18} />
            </button>
            <button type="button" className="mo-icon-btn" aria-label="더보기" disabled>
              <MoreHorizontal size={18} />
            </button>
          </div>
        }
        subheader={
          searchOpen ? (
            <label className="mo-search mo-search--bar">
              <input
                type="search"
                placeholder="사진 및 앨범 검색"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
          ) : null
        }
      >
        {tab === 'collections' ? (
          <div className="mo-collections">
            <section className="mo-collections__block">
              <div className="mo-collections__head">
                <h2>추억</h2>
                <button type="button" className="mo-text-link" onClick={() => setTab('library')}>
                  모두 보기
                </button>
              </div>
              <div className="mo-memory-rail">
                {albums.map((album) => (
                  <button
                    key={album.project.id}
                    type="button"
                    className="mo-memory-card"
                    onClick={() => setView({ kind: 'album', project: album.project.id })}
                  >
                    {album.cover ? <img src={album.cover} alt="" /> : null}
                    <span className="mo-memory-card__fade" />
                    <span className="mo-memory-card__meta">
                      <strong>{album.project.name}</strong>
                      <em>{countLabel(album.items)}</em>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="mo-collections__block">
              <div className="mo-collections__head">
                <h2>앨범</h2>
              </div>
              <div className="mo-album-grid">
                {albums.map((album) => (
                  <button
                    key={`pin-${album.project.id}`}
                    type="button"
                    className="mo-album-tile"
                    onClick={() => setView({ kind: 'album', project: album.project.id })}
                  >
                    <span className="mo-album-tile__cover">
                      {album.cover ? <img src={album.cover} alt="" /> : null}
                    </span>
                    <strong>{album.project.tabLabel}</strong>
                    <em>{album.count}</em>
                  </button>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="mo-library">
            <div className="mo-segment" role="tablist">
              {(
                [
                  ['all', '전체'],
                  ['images', '사진'],
                  ['videos', '동영상'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={type === id ? 'is-on' : ''}
                  onClick={() => setType(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="mo-gallery__album-count">{libraryItems.length}장</p>
            <div className="mo-photo-grid">
              {libraryItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="mo-photo-grid__cell"
                  onClick={() => setActiveId(item.id)}
                >
                  {item.type === 'video' ? (
                    <GalleryVideoThumb src={item.src} poster={item.thumbnail || undefined} />
                  ) : (
                    <img src={item.thumbnail || item.src} alt="" loading="lazy" />
                  )}
                  {item.type === 'video' ? (
                    <span className="mo-photo-grid__play">
                      <Play size={11} fill="currentColor" strokeWidth={0} />
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        )}
      </MobileAppShell>

      {active ? (
        <MobileMediaViewer
          src={active.src}
          alt={galleryItemLabel(active, activeIndex + 1)}
          type={active.type === 'video' ? 'video' : 'image'}
          poster={active.thumbnail || undefined}
          counter={`${activeIndex + 1} / ${viewerList.length}`}
          onClose={() => setActiveId(null)}
          onPrev={() =>
            setActiveId(viewerList[(activeIndex - 1 + viewerList.length) % viewerList.length].id)
          }
          onNext={() => setActiveId(viewerList[(activeIndex + 1) % viewerList.length].id)}
        />
      ) : null}
    </>
  )
}
