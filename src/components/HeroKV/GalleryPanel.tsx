import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Info, Play, Search, X } from 'lucide-react'
import {
  filterGalleryByProject,
  filterGalleryItems,
  galleryItemLabel,
  galleryItems,
  searchGalleryItems,
  type GalleryFilter,
  type GalleryItem,
  type GalleryProjectFilter,
} from '../../data/gallery'
import { GALLERY_PROJECT_OPTIONS } from '../../data/galleryProjects'
import GalleryVideoThumb from './GalleryVideoThumb'
import './GalleryPanel.css'

type GalleryPanelProps = {
  onCloseModal: () => void
}

const PROJECT_TABS: { id: GalleryProjectFilter; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  ...GALLERY_PROJECT_OPTIONS.map((project) => ({
    id: project.id as GalleryProjectFilter,
    label: project.tabLabel,
  })),
]

export default function GalleryPanel({ onCloseModal }: GalleryPanelProps) {
  const [filter, setFilter] = useState<GalleryFilter>('all')
  const [projectFilter, setProjectFilter] = useState<GalleryProjectFilter>('all')
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [infoOpen, setInfoOpen] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const activeProjectTabRef = useRef<HTMLButtonElement>(null)
  const savedScrollTop = useRef(0)

  const filtered = useMemo(() => {
    const byProject = filterGalleryByProject(galleryItems, projectFilter)
    const byType = filterGalleryItems(byProject, filter)
    return searchGalleryItems(byType, query)
  }, [filter, projectFilter, query])

  const activeIndex = activeId ? filtered.findIndex((item) => item.id === activeId) : -1
  const activeItem = activeIndex >= 0 ? filtered[activeIndex] : null
  const inDetail = Boolean(activeItem)
  const visibleCount = filtered.length

  const resetScroll = () => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }

  const openItem = (item: GalleryItem) => {
    if (scrollRef.current) savedScrollTop.current = scrollRef.current.scrollTop
    setInfoOpen(false)
    setActiveId(item.id)
  }

  const backToGrid = () => {
    setInfoOpen(false)
    setActiveId(null)
    requestAnimationFrame(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = savedScrollTop.current
    })
  }

  const step = (direction: -1 | 1) => {
    if (filtered.length === 0 || activeIndex < 0) return
    setInfoOpen(false)
    const next = (activeIndex + direction + filtered.length) % filtered.length
    setActiveId(filtered[next].id)
  }

  useEffect(() => {
    if (!searchOpen) return
    searchRef.current?.focus()
  }, [searchOpen])

  useEffect(() => {
    resetScroll()
  }, [filter, projectFilter, query])

  useEffect(() => {
    activeProjectTabRef.current?.scrollIntoView({
      behavior: 'smooth',
      inline: 'nearest',
      block: 'nearest',
    })
  }, [projectFilter])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (infoOpen) {
          event.preventDefault()
          event.stopImmediatePropagation()
          setInfoOpen(false)
          return
        }
        if (searchOpen) {
          event.preventDefault()
          event.stopImmediatePropagation()
          setSearchOpen(false)
          setQuery('')
          return
        }
        if (inDetail) {
          event.preventDefault()
          event.stopImmediatePropagation()
          setActiveId(null)
          requestAnimationFrame(() => {
            if (scrollRef.current) scrollRef.current.scrollTop = savedScrollTop.current
          })
        }
        return
      }
      if (!inDetail || activeIndex < 0 || filtered.length === 0) return
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setInfoOpen(false)
        const next = (activeIndex - 1 + filtered.length) % filtered.length
        setActiveId(filtered[next].id)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        setInfoOpen(false)
        const next = (activeIndex + 1) % filtered.length
        setActiveId(filtered[next].id)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [inDetail, activeIndex, filtered, onCloseModal, infoOpen, searchOpen])

  useEffect(() => {
    if (activeId && activeIndex < 0) setActiveId(null)
  }, [activeId, activeIndex])

  return (
    <div className={`gallery${inDetail ? ' is-detail' : ''}`}>
      {inDetail && activeItem ? (
        <DetailView
          item={activeItem}
          index={activeIndex}
          total={filtered.length}
          infoOpen={infoOpen}
          onToggleInfo={() => setInfoOpen((v) => !v)}
          onCloseInfo={() => setInfoOpen(false)}
          onBack={backToGrid}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      ) : (
        <>
          <header className="gallery__header">
            <div className="gallery__header-actions">
              {searchOpen ? (
                <div className="gallery__search">
                  <Search size={14} strokeWidth={2} aria-hidden="true" />
                  <input
                    ref={searchRef}
                    type="search"
                    className="gallery__search-input"
                    placeholder="Search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    aria-label="Search gallery"
                  />
                  <button
                    type="button"
                    className="gallery__search-clear"
                    aria-label="Close search"
                    onClick={() => {
                      setSearchOpen(false)
                      setQuery('')
                    }}
                  >
                    <X size={13} strokeWidth={2} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="gallery__icon-btn"
                  aria-label="Search"
                  onClick={() => setSearchOpen(true)}
                >
                  <Search size={18} strokeWidth={2} />
                </button>
              )}
            </div>
          </header>

          <div className="gallery__library">
            <h2 id="tool-modal-title" className="gallery__library-title">
              GALLERY
            </h2>
            <p className="gallery__library-count">{visibleCount} items</p>
          </div>

          <div className="gallery__project-tabs-wrap">
            <div className="gallery__project-tabs" role="tablist" aria-label="Projects">
              {PROJECT_TABS.map((tab) => {
                const isOn = projectFilter === tab.id
                return (
                  <button
                    key={tab.id}
                    ref={isOn ? activeProjectTabRef : undefined}
                    type="button"
                    role="tab"
                    aria-selected={isOn}
                    className={`gallery__project-tab${isOn ? ' is-on' : ''}`}
                    onClick={() => setProjectFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="gallery__segment-wrap">
            <div className="gallery__segment" role="tablist" aria-label="Gallery categories">
              {(
                [
                  ['all', 'All'],
                  ['images', 'Photos'],
                  ['videos', 'Videos'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={filter === id}
                  className={`gallery__seg${filter === id ? ' is-on' : ''}`}
                  onClick={() => setFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div ref={scrollRef} className="gallery__scroll">
            <div className="gallery__grid">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="gallery__cell"
                  onClick={() => openItem(item)}
                  aria-label={galleryItemLabel(item)}
                >
                  {item.type === 'video' ? (
                    <GalleryVideoThumb src={item.src} poster={item.thumbnail || undefined} />
                  ) : (
                    <img src={item.thumbnail || item.src} alt="" draggable={false} loading="lazy" />
                  )}
                  <span className="gallery__veil" aria-hidden="true" />
                  {item.type === 'video' ? (
                    <span className="gallery__video-meta" aria-hidden="true">
                      <Play size={12} fill="currentColor" strokeWidth={0} />
                      {item.duration ? <span>{item.duration}</span> : null}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
            {filtered.length === 0 ? <p className="gallery__empty">No items found.</p> : null}
          </div>
        </>
      )}
    </div>
  )
}

function DetailView({
  item,
  index,
  total,
  infoOpen,
  onToggleInfo,
  onCloseInfo,
  onBack,
  onPrev,
  onNext,
}: {
  item: GalleryItem
  index: number
  total: number
  infoOpen: boolean
  onToggleInfo: () => void
  onCloseInfo: () => void
  onBack: () => void
  onPrev: () => void
  onNext: () => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    return () => {
      video?.pause()
    }
  }, [item.id])

  return (
    <div className="gallery-detail">
      <header className="gallery-detail__bar">
        <button type="button" className="gallery-detail__back" onClick={onBack} aria-label="뒤로">
          <ChevronLeft size={18} strokeWidth={2} />
          <span>Back</span>
        </button>
        {/* Stored file names are not shown to visitors; keep the slot empty so the header layout is unchanged. */}
        <h2 id="tool-modal-title" className="gallery-detail__title" aria-label="Gallery" />
        <div className="gallery-detail__actions">
          <button
            type="button"
            className={`gallery__icon-btn${infoOpen ? ' is-on' : ''}`}
            aria-label="Info"
            aria-expanded={infoOpen}
            onClick={onToggleInfo}
          >
            <Info size={15} strokeWidth={2} />
          </button>
          {infoOpen ? (
            <div className="gallery-detail__info" role="dialog" aria-label="Item info">
              <button
                type="button"
                className="gallery-detail__info-close"
                aria-label="Close info"
                onClick={onCloseInfo}
              >
                <X size={12} strokeWidth={2} />
              </button>
              <dl className="gallery-detail__info-list">
                <div>
                  <dt>Project</dt>
                  <dd>{item.projectName}</dd>
                </div>
                {item.tool ? (
                  <div>
                    <dt>Tool</dt>
                    <dd>{item.tool}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>Type</dt>
                  <dd>{item.type === 'video' ? 'Video' : 'Image'}</dd>
                </div>
              </dl>
            </div>
          ) : null}
        </div>
      </header>

      <div className="gallery-detail__stage">
        {item.type === 'video' ? (
          <video
            key={item.id}
            ref={videoRef}
            className="gallery-detail__media"
            src={item.src}
            poster={item.thumbnail || undefined}
            controls
            playsInline
            preload="metadata"
          />
        ) : (
          <img
            key={item.id}
            className="gallery-detail__media"
            src={item.src}
            alt={galleryItemLabel(item, index + 1)}
            draggable={false}
          />
        )}
      </div>

      <footer className="gallery-detail__footer">
        <button type="button" className="gallery-detail__nav-btn" aria-label="이전" onClick={onPrev}>
          <ChevronLeft size={18} strokeWidth={2} />
        </button>
        <p className="gallery-detail__index">
          {index + 1} / {total}
        </p>
        <button type="button" className="gallery-detail__nav-btn" aria-label="다음" onClick={onNext}>
          <ChevronRight size={18} strokeWidth={2} />
        </button>
      </footer>
    </div>
  )
}
