import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, House, Search, ZoomIn } from 'lucide-react'
import {
  projectCategories,
  projects,
  type CaseSection,
  type Project,
  type ProjectFilter,
} from '../../data/projects'
import MobileAppShell from './MobileAppShell'
import MobileFullPageViewer from './MobileFullPageViewer'
import MobileMediaViewer from './MobileMediaViewer'

type MobileProjectsAppProps = {
  onClose: () => void
  initialProjectId?: string | null
}

type HistoryEntry = { view: 'list' } | { view: 'detail'; projectId: string }

function categoryLabel(category: Project['category']) {
  return projectCategories.find((item) => item.id === category)?.label ?? category
}

function ProjectDetailBody({
  project,
  onOpenImage,
  onOpenFullPage,
}: {
  project: Project
  onOpenImage: (src: string, list?: string[]) => void
  onOpenFullPage: (src: string) => void
}) {
  const screenImages =
    project.sections
      .filter((section): section is Extract<CaseSection, { type: 'screens' }> => section.type === 'screens')
      .flatMap((section) =>
        (section.items ?? [])
          .map((item) => item.fullImage || item.image)
          .filter((src): src is string => Boolean(src)),
      ) ?? []

  const overviewCopy = project.sections.filter((section) => section.type === 'overview')

  return (
    <div className="mo-case">
      <button
        type="button"
        className="mo-case__hero"
        onClick={() => {
          const src = project.heroImage || project.image
          if (src) onOpenImage(src, screenImages.length ? screenImages : [src])
        }}
      >
        {(project.heroImage || project.image) && (
          <img src={project.heroImage || project.image} alt="" />
        )}
      </button>

      {project.website ? (
        <a
          className="mo-case__live"
          href={project.website}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit ${project.name} live website`}
        >
          VIEW LIVE SITE
          <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
        </a>
      ) : null}

      <header className="mo-case__head">
        <p className="mo-case__cat">{categoryLabel(project.category)}</p>
        <h2>{project.name}</h2>
        {project.subtitle || project.description ? (
          <p className="mo-case__summary">{project.subtitle || project.description}</p>
        ) : null}
        {(project.tools?.length || project.tags?.length) ? (
          <div className="mo-tags">
            {(project.tools ?? project.tags ?? []).slice(0, 8).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        ) : null}
      </header>

      <section className="mo-case__block">
        <h3>Overview</h3>
        <div className="mo-card mo-meta-stack">
          {project.period ? (
            <div className="mo-meta-stack__row">
              <span>기간</span>
              <strong>{project.period}</strong>
            </div>
          ) : null}
          {project.role?.length ? (
            <div className="mo-meta-stack__row">
              <span>역할</span>
              <strong>{project.role.join(', ')}</strong>
            </div>
          ) : null}
          {project.team ? (
            <div className="mo-meta-stack__row">
              <span>팀</span>
              <strong>{project.team}</strong>
            </div>
          ) : null}
          <div className="mo-meta-stack__row">
            <span>유형</span>
            <strong>{categoryLabel(project.category)}</strong>
          </div>
        </div>
        {overviewCopy.map((section, i) => {
          if (section.type !== 'overview') return null
          return (
            <div key={`ov-${i}`} className="mo-case__copy">
              {section.keyMessage ? <p className="mo-lead">{section.keyMessage}</p> : null}
              {section.description.split(/\n\n+/).map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>
          )
        })}
      </section>

      {project.detailImage ? (
        <section className="mo-case__block">
          <article className="mo-card mo-full-preview">
            <p className="mo-full-preview__label">FULL PAGE PREVIEW</p>
            <h3>상세페이지 전체 디자인</h3>
            <p className="mo-full-preview__desc">전체 디자인을 한눈에 확인해 보세요.</p>
            <button
              type="button"
              className="mo-full-preview__frame"
              aria-label={`${project.name} 상세페이지 전체 보기`}
              onClick={() => onOpenFullPage(project.detailImage!)}
            >
              <img src={project.detailImage} alt="" draggable={false} />
              <span className="mo-full-preview__fade" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="mo-full-preview__cta"
              onClick={() => onOpenFullPage(project.detailImage!)}
            >
              <ZoomIn size={16} strokeWidth={2} />
              전체 상세페이지 보기
            </button>
          </article>
        </section>
      ) : null}

      {project.sections.map((section, i) => {
        if (section.type === 'designSystem') {
          const has =
            (section.colors && section.colors.length > 0) ||
            section.typography ||
            (section.groups && section.groups.length > 0)
          if (!has) return null
          return (
            <section key={`ds-${i}`} className="mo-case__block">
              <h3>{section.title || 'Design Concept'}</h3>
              {project.concept ? <p className="mo-case__prose">{project.concept}</p> : null}
              {project.keywords?.length ? (
                <div className="mo-tags">
                  {project.keywords.map((word) => (
                    <span key={word}>{word}</span>
                  ))}
                </div>
              ) : null}
              <div className="mo-card mo-design-system">
                {section.colors?.length ? (
                  <div className="mo-design-system__block">
                    <p className="mo-design-system__label">COLOR PALETTE</p>
                    <div className="mo-swatches">
                      {section.colors.map((color) => (
                        <span key={color} style={{ background: color }} title={color} />
                      ))}
                    </div>
                  </div>
                ) : null}
                {section.typography ? (
                  <div className="mo-design-system__block">
                    <p className="mo-design-system__label">TYPOGRAPHY</p>
                    <p className="mo-design-system__font">{section.typography.family}</p>
                    {section.typography.styles?.length ? (
                      <p className="mo-design-system__styles">{section.typography.styles.join(' · ')}</p>
                    ) : null}
                  </div>
                ) : null}
                {section.groups?.map((group) => (
                  <div key={group.title} className="mo-design-system__block">
                    <p className="mo-design-system__label">{group.title}</p>
                    <p className="mo-design-system__styles">{group.items.join(' · ')}</p>
                  </div>
                ))}
              </div>
            </section>
          )
        }

        if (section.type === 'goal' || section.type === 'challenge' || section.type === 'solution') {
          return (
            <section key={`${section.type}-${i}`} className="mo-case__block">
              <h3>
                {section.title ||
                  (section.type === 'goal'
                    ? 'Goal'
                    : section.type === 'challenge'
                      ? '문제 정의'
                      : 'Design Process')}
              </h3>
              {'description' in section && section.description ? (
                <p className="mo-case__prose">{section.description}</p>
              ) : null}
              {'items' in section && section.items ? (
                <ul className="mo-bullets">
                  {section.items.map((item) =>
                    typeof item === 'string' ? (
                      <li key={item}>{item}</li>
                    ) : (
                      <li key={item.title}>
                        <strong>{item.title}</strong>
                        {'text' in item && item.text ? <span>{item.text}</span> : null}
                      </li>
                    ),
                  )}
                </ul>
              ) : null}
            </section>
          )
        }

        if (section.type === 'designPoint') {
          return (
            <section key={`dp-${i}`} className="mo-case__block">
              <h3>{section.title || 'Design Process'}</h3>
              {section.points.map((point) => (
                <article key={point.title} className="mo-card mo-point">
                  <h4>{point.title}</h4>
                  <p>{point.text}</p>
                  {point.image ? (
                    <button type="button" onClick={() => onOpenImage(point.image!, [point.image!])}>
                      <img src={point.image} alt="" />
                    </button>
                  ) : null}
                </article>
              ))}
            </section>
          )
        }

        if (section.type === 'process') {
          return (
            <section key={`pr-${i}`} className="mo-case__block">
              <h3>{section.title || 'Process'}</h3>
              <ol className="mo-steps">
                {section.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </section>
          )
        }

        if (section.type === 'screens') {
          const items = section.items?.filter((item) => item.image || item.fullImage) ?? []
          if (!items.length) return null
          return (
            <section key={`sc-${i}`} className="mo-case__block">
              <h3>{section.title || 'Main Screens'}</h3>
              <div className="mo-screens">
                {items.map((item) => {
                  const thumb = item.image || item.fullImage!
                  const full = item.fullImage || item.image!
                  return (
                    <button
                      key={String(item.id)}
                      type="button"
                      className="mo-screens__item"
                      onClick={() => onOpenImage(full, screenImages)}
                    >
                      <img src={thumb} alt={item.title} style={{ objectPosition: item.objectPosition }} />
                      <span>{item.title}</span>
                    </button>
                  )
                })}
              </div>
            </section>
          )
        }

        if (section.type === 'result') {
          return (
            <section key={`rs-${i}`} className="mo-case__block">
              <h3>{section.title || 'Result'}</h3>
              {section.description ? <p className="mo-case__prose">{section.description}</p> : null}
              {section.items?.length ? (
                <ul className="mo-bullets">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          )
        }

        return null
      })}

      {project.website ? (
        <a className="mo-primary-link" href={project.website} target="_blank" rel="noopener noreferrer">
          사이트 열어보기
        </a>
      ) : null}
    </div>
  )
}

export default function MobileProjectsApp({ onClose, initialProjectId = null }: MobileProjectsAppProps) {
  const [category, setCategory] = useState<ProjectFilter>('all')
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [history, setHistory] = useState<HistoryEntry[]>(() =>
    initialProjectId ? [{ view: 'list' }, { view: 'detail', projectId: initialProjectId }] : [{ view: 'list' }],
  )
  const [future, setFuture] = useState<HistoryEntry[]>([])
  const [lightbox, setLightbox] = useState<{ src: string; list: string[] } | null>(null)
  const [fullPageSrc, setFullPageSrc] = useState<string | null>(null)

  useEffect(() => {
    if (!initialProjectId) return
    setHistory([{ view: 'list' }, { view: 'detail', projectId: initialProjectId }])
    setFuture([])
  }, [initialProjectId])

  const current = history[history.length - 1] ?? { view: 'list' as const }
  const project =
    current.view === 'detail' ? projects.find((item) => item.id === current.projectId) ?? null : null

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return projects.filter((item) => {
      if (category !== 'all' && item.category !== category) return false
      if (!q) return true
      return `${item.name} ${item.description} ${item.disciplines}`.toLowerCase().includes(q)
    })
  }, [category, query])

  const push = (entry: HistoryEntry) => {
    setHistory((prev) => [...prev, entry])
    setFuture([])
  }

  const goBack = () => {
    if (history.length <= 1) {
      onClose()
      return
    }
    const popped = history[history.length - 1]
    setHistory(history.slice(0, -1))
    setFuture([popped, ...future])
  }

  const goForward = () => {
    if (!future.length) return
    const [first, ...rest] = future
    setHistory([...history, first])
    setFuture(rest)
  }

  const footer = (
    <div className="mo-safari-bar">
      <button type="button" aria-label="뒤로" disabled={history.length <= 1} onClick={goBack}>
        <ChevronLeft size={22} strokeWidth={2} />
      </button>
      <button type="button" aria-label="앞으로" disabled={!future.length} onClick={goForward}>
        <ChevronRight size={22} strokeWidth={2} />
      </button>
      <p className="mo-safari-bar__label">{project?.name ?? 'Projects'}</p>
      <button type="button" aria-label="홈으로" onClick={onClose}>
        <House size={20} strokeWidth={1.9} />
      </button>
    </div>
  )

  const openLightbox = (src: string, list: string[] = [src]) => {
    setLightbox({ src, list: list.length ? list : [src] })
  }

  if (project) {
    const lbIndex = lightbox ? lightbox.list.indexOf(lightbox.src) : -1
    return (
      <>
        <MobileAppShell
          title={project.name}
          onClose={onClose}
          onBack={goBack}
          backLabel="Projects"
          footer={footer}
        >
          <ProjectDetailBody
            project={project}
            onOpenImage={openLightbox}
            onOpenFullPage={setFullPageSrc}
          />
        </MobileAppShell>
        {lightbox ? (
          <MobileMediaViewer
            src={lightbox.src}
            counter={
              lightbox.list.length > 1 ? `${Math.max(1, lbIndex + 1)} / ${lightbox.list.length}` : undefined
            }
            onClose={() => setLightbox(null)}
            onPrev={() => {
              if (lbIndex < 0) return
              const next = lightbox.list[(lbIndex - 1 + lightbox.list.length) % lightbox.list.length]
              setLightbox({ ...lightbox, src: next })
            }}
            onNext={() => {
              if (lbIndex < 0) return
              const next = lightbox.list[(lbIndex + 1) % lightbox.list.length]
              setLightbox({ ...lightbox, src: next })
            }}
          />
        ) : null}
        {fullPageSrc ? (
          <MobileFullPageViewer
            src={fullPageSrc}
            title={project.name}
            onClose={() => setFullPageSrc(null)}
          />
        ) : null}
      </>
    )
  }

  return (
    <MobileAppShell
      title="Projects"
      onClose={onClose}
      footer={footer}
      trailing={
        <button
          type="button"
          className="mo-icon-btn"
          aria-label="검색"
          onClick={() => setSearchOpen((value) => !value)}
        >
          <Search size={18} strokeWidth={2} />
        </button>
      }
      subheader={
        <>
          {searchOpen ? (
            <label className="mo-search mo-search--bar">
              <input
                type="search"
                placeholder="프로젝트 검색"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                autoFocus
              />
            </label>
          ) : null}
          <div className="mo-pills" role="tablist" aria-label="프로젝트 분류">
            {projectCategories.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                className={category === item.id ? 'is-on' : ''}
                onClick={() => setCategory(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </>
      }
    >
      <ul className="mo-project-list">
        {filtered.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className="mo-project-row"
              onClick={() => push({ view: 'detail', projectId: item.id })}
            >
              <span className="mo-project-row__thumb">
                {item.image ? <img src={item.image} alt="" loading="lazy" /> : null}
              </span>
              <span className="mo-project-row__body">
                <strong>{item.name}</strong>
                <em>{categoryLabel(item.category)}</em>
                <span>{item.description}</span>
              </span>
              <ChevronRight size={18} strokeWidth={1.8} className="mo-project-row__chevron" />
            </button>
          </li>
        ))}
      </ul>
      {!filtered.length ? <p className="mo-empty">검색 결과가 없습니다.</p> : null}
    </MobileAppShell>
  )
}
