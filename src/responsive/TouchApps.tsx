import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, Play, X } from 'lucide-react'
import {
  aboutMeData,
  aboutSectionVisible,
  visibleAboutNavItems,
  type AboutSectionId,
} from '../data/aboutMe'
import { dockActions } from '../data/dockActions'
import {
  filterGalleryByProject,
  filterGalleryItems,
  galleryItemLabel,
  galleryItems,
  type GalleryFilter,
  type GalleryProjectFilter,
} from '../data/gallery'
import { GALLERY_PROJECT_OPTIONS } from '../data/galleryProjects'
import { projectCategories, projects, type Project, type ProjectFilter } from '../data/projects'
import { tools, type ToolItem } from '../data/tools'
import GalleryVideoThumb from '../components/HeroKV/GalleryVideoThumb'
import './touchApps.css'

export type TouchAppId =
  | 'home'
  | 'projects'
  | 'about'
  | 'gallery'
  | 'phone'
  | 'resume'
  | `tool:${string}`

type TouchAppsProps = {
  app: TouchAppId
  variant: 'mobile' | 'tablet'
  onClose: () => void
  onOpenProjectLive?: (url: string) => void
}

function AppChrome({
  title,
  variant,
  onClose,
  children,
  aside,
}: {
  title: string
  variant: 'mobile' | 'tablet'
  onClose: () => void
  children: ReactNode
  aside?: React.ReactNode
}) {
  return (
    <div className={`touch-app is-${variant}`}>
      <header className="touch-app__bar">
        <button type="button" className="touch-app__back" onClick={onClose} aria-label="뒤로">
          <ChevronLeft size={22} strokeWidth={2} />
          <span>Back</span>
        </button>
        <h2 className="touch-app__title">{title}</h2>
        <span className="touch-app__bar-spacer" />
      </header>
      <div className={`touch-app__body${aside ? ' has-aside' : ''}`}>
        {aside ? <aside className="touch-app__aside">{aside}</aside> : null}
        <div className="touch-app__main">{children}</div>
      </div>
    </div>
  )
}

function ProjectsApp({ variant, onClose }: { variant: 'mobile' | 'tablet'; onClose: () => void }) {
  const [category, setCategory] = useState<ProjectFilter>('all')
  const [selected, setSelected] = useState<Project | null>(null)
  const filtered = useMemo(
    () => projects.filter((p) => category === 'all' || p.category === category),
    [category],
  )

  const aside = (
    <ul className="touch-nav">
      {projectCategories.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            className={category === item.id ? 'is-on' : ''}
            onClick={() => {
              setCategory(item.id)
              setSelected(null)
            }}
          >
            {item.label}
          </button>
        </li>
      ))}
    </ul>
  )

  if (selected) {
    return (
      <AppChrome title={selected.name} variant={variant} onClose={() => setSelected(null)}>
        <article className="touch-project-detail">
          {selected.image ? (
            <img src={selected.image} alt="" className="touch-project-detail__hero" />
          ) : null}
          <p className="touch-project-detail__meta">
            {selected.disciplines} · {selected.year}
          </p>
          <p className="touch-project-detail__copy">{selected.description}</p>
          {selected.website ? (
            <a
              className="touch-project-detail__live"
              href={selected.website}
              target="_blank"
              rel="noopener noreferrer"
            >
              VIEW LIVE SITE
            </a>
          ) : null}
        </article>
      </AppChrome>
    )
  }

  return (
    <AppChrome
      title="PROJECTS"
      variant={variant}
      onClose={onClose}
      aside={variant === 'tablet' ? aside : undefined}
    >
      {variant === 'mobile' ? (
        <div className="touch-tabs" role="tablist">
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
      ) : null}
      <div className={`touch-project-grid is-${variant}`}>
        {filtered.map((project) => (
          <button
            key={project.id}
            type="button"
            className="touch-project-card"
            onClick={() => setSelected(project)}
          >
            <span className="touch-project-card__shot">
              {project.image ? <img src={project.image} alt="" draggable={false} /> : null}
            </span>
            <span className="touch-project-card__name">{project.name}</span>
            <span className="touch-project-card__meta">{project.disciplines}</span>
          </button>
        ))}
      </div>
    </AppChrome>
  )
}

function AboutApp({ variant, onClose }: { variant: 'mobile' | 'tablet'; onClose: () => void }) {
  const [active, setActive] = useState<AboutSectionId>('profile')
  const mainRef = useRef<HTMLDivElement>(null)
  const refs = useRef<Partial<Record<AboutSectionId, HTMLElement | null>>>({})
  const lock = useRef(false)

  useEffect(() => {
    const root = mainRef.current
    if (!root || variant !== 'tablet') return
    const io = new IntersectionObserver(
      (entries) => {
        if (lock.current) return
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        const id = (hit?.target as HTMLElement | undefined)?.dataset.section as AboutSectionId | undefined
        if (id) setActive(id)
      },
      { root, rootMargin: '-10% 0px -55% 0px', threshold: [0.15, 0.35] },
    )
    visibleAboutNavItems.forEach((item) => {
      const node = refs.current[item.id]
      if (node) io.observe(node)
    })
    return () => io.disconnect()
  }, [variant])

  const jump = (id: AboutSectionId) => {
    const root = mainRef.current
    const target = refs.current[id]
    if (!root || !target) return
    lock.current = true
    setActive(id)
    const top = target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - 8
    root.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
    window.setTimeout(() => {
      lock.current = false
    }, 600)
  }

  const {
    profile,
    skills,
    experience,
    projectExperience,
    education,
    licenses,
    awards,
    learningGrowth,
    contact,
  } = aboutMeData

  const content = (
    <div className="touch-about" ref={mainRef}>
      <section
        data-section="profile"
        ref={(n) => {
          refs.current.profile = n
        }}
      >
        <h3>01 PROFILE</h3>
        <div className="touch-about__profile">
          <div>
            <p className="touch-about__name">{profile.nameKo || '이름'}</p>
            <p className="touch-about__role">{profile.role}</p>
            <p className="touch-about__desc">
              {profile.description || '자기소개를 입력하면 이 영역에 표시됩니다.'}
            </p>
          </div>
          <div className="touch-about__photo">{profile.image ? <img src={profile.image} alt="" /> : 'IMAGE'}</div>
        </div>
      </section>

      <section
        data-section="skills"
        ref={(n) => {
          refs.current.skills = n
        }}
      >
        <h3>02 SKILLS</h3>
        <div className="touch-about__skill">
          <h4>디자인</h4>
          <p>{skills.design.map((i) => i.name).join(' / ')}</p>
        </div>
        <div className="touch-about__skill">
          <h4>웹 퍼블리싱</h4>
          <p>{skills.publishing.map((i) => i.name).join(' / ')}</p>
        </div>
        <div className="touch-about__skill">
          <h4>프론트엔드</h4>
          <p>{skills.frontend.map((i) => i.name).join(' / ')}</p>
        </div>
        <div className="touch-about__skill">
          <h4>AI 및 협업 도구</h4>
          <p>{skills.workflow.map((i) => i.name).join(' / ')}</p>
        </div>
      </section>

      <section
        data-section="experience"
        ref={(n) => {
          refs.current.experience = n
        }}
      >
        <h3>03 EXPERIENCE</h3>
        {experience.length ? (
          experience.map((item) => (
            <p key={item.id}>
              <strong>{item.period}</strong> {item.title}
            </p>
          ))
        ) : (
          <p className="is-muted">경력 정보를 추가하면 표시됩니다.</p>
        )}
      </section>

      <section
        data-section="education"
        ref={(n) => {
          refs.current.education = n
        }}
      >
        <h3>04 EDUCATION</h3>
        {education.length ? (
          education.map((item) => (
            <p key={item.id}>
              <strong>{item.period}</strong> {item.school}
              {item.status ? ` · ${item.status}` : ''}
            </p>
          ))
        ) : (
          <p className="is-muted">학력 정보를 추가하면 표시됩니다.</p>
        )}
      </section>

      {aboutSectionVisible('projects') ? (
        <section
          data-section="projects"
          ref={(n) => {
            refs.current.projects = n
          }}
        >
          <h3>05 PROJECT EXPERIENCE</h3>
          {projectExperience.map((item) => (
            <p key={item.id}>
              <strong>{item.title}</strong> {item.role}
            </p>
          ))}
        </section>
      ) : null}

      <section
        data-section="license"
        ref={(n) => {
          refs.current.license = n
        }}
      >
        <h3>06 LICENSE</h3>
        {licenses.length ? (
          licenses.map((item) => (
            <p key={item.id}>
              <strong>{item.year}</strong> {item.name}
            </p>
          ))
        ) : (
          <p className="is-muted">자격증 정보를 추가하면 표시됩니다.</p>
        )}
      </section>

      {aboutSectionVisible('awards') ? (
        <section
          data-section="awards"
          ref={(n) => {
            refs.current.awards = n
          }}
        >
          <h3>07 수상 내역</h3>
          {awards.map((item) => (
            <p key={item.id}>
              <strong>{item.date}</strong> {item.name} · {item.projectName}
              {item.isTeamAward ? ' (팀 프로젝트)' : ''}
            </p>
          ))}
        </section>
      ) : null}

      {aboutSectionVisible('growth') ? (
        <section
          data-section="growth"
          ref={(n) => {
            refs.current.growth = n
          }}
        >
          <h3>08 성장 과정</h3>
          {learningGrowth.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 20)}>{paragraph}</p>
          ))}
          {learningGrowth.steps.map((step) => (
            <p key={step}>{step}</p>
          ))}
        </section>
      ) : null}

      <section
        data-section="contact"
        ref={(n) => {
          refs.current.contact = n
        }}
      >
        <h3>09 연락처</h3>
        <ul>
          {contact.links.map((item) => (
            <li key={item.id}>
              <span>{item.label}</span>
              <span>{item.value || '—'}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )

  const aside = (
    <ul className="touch-nav">
      {visibleAboutNavItems.map((item) => (
        <li key={item.id}>
          <button type="button" className={active === item.id ? 'is-on' : ''} onClick={() => jump(item.id)}>
            {item.label}
          </button>
        </li>
      ))}
    </ul>
  )

  return (
    <AppChrome
      title="ABOUT ME"
      variant={variant}
      onClose={onClose}
      aside={variant === 'tablet' ? aside : undefined}
    >
      {content}
    </AppChrome>
  )
}

function GalleryApp({ variant, onClose }: { variant: 'mobile' | 'tablet'; onClose: () => void }) {
  const [project, setProject] = useState<GalleryProjectFilter>('all')
  const [type, setType] = useState<GalleryFilter>('all')
  const [activeId, setActiveId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    return filterGalleryItems(filterGalleryByProject(galleryItems, project), type)
  }, [project, type])

  const activeIndex = activeId ? filtered.findIndex((i) => i.id === activeId) : -1
  const active = activeIndex >= 0 ? filtered[activeIndex] : null

  if (active) {
    return (
      <div className={`touch-gallery-viewer is-${variant}`}>
        <button type="button" className="touch-gallery-viewer__close" onClick={() => setActiveId(null)}>
          <X size={20} />
        </button>
        {active.type === 'video' ? (
          <video src={active.src} controls playsInline poster={active.thumbnail || undefined} />
        ) : (
          <img src={active.src} alt={galleryItemLabel(active, activeIndex + 1)} />
        )}
        <div className="touch-gallery-viewer__nav">
          <button
            type="button"
            onClick={() =>
              setActiveId(filtered[(activeIndex - 1 + filtered.length) % filtered.length].id)
            }
          >
            Prev
          </button>
          <span>
            {activeIndex + 1} / {filtered.length}
          </span>
          <button
            type="button"
            onClick={() => setActiveId(filtered[(activeIndex + 1) % filtered.length].id)}
          >
            Next
          </button>
        </div>
      </div>
    )
  }

  return (
    <AppChrome title="GALLERY" variant={variant} onClose={onClose}>
      <p className="touch-gallery__count">{filtered.length} items</p>
      <div className="touch-tabs">
        <button type="button" className={project === 'all' ? 'is-on' : ''} onClick={() => setProject('all')}>
          All Projects
        </button>
        {GALLERY_PROJECT_OPTIONS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={project === p.id ? 'is-on' : ''}
            onClick={() => setProject(p.id)}
          >
            {p.tabLabel}
          </button>
        ))}
      </div>
      <div className="touch-segment">
        {(
          [
            ['all', 'All'],
            ['images', 'Photos'],
            ['videos', 'Videos'],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" className={type === id ? 'is-on' : ''} onClick={() => setType(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className={`touch-gallery-grid is-${variant}`}>
        {filtered.map((item) => (
          <button key={item.id} type="button" className="touch-gallery-cell" onClick={() => setActiveId(item.id)}>
            {item.type === 'video' ? (
              <GalleryVideoThumb src={item.src} poster={item.thumbnail || undefined} />
            ) : (
              <img src={item.thumbnail || item.src} alt="" loading="lazy" />
            )}
            {item.type === 'video' ? (
              <span className="touch-gallery-cell__play">
                <Play size={12} fill="currentColor" strokeWidth={0} />
              </span>
            ) : null}
          </button>
        ))}
      </div>
    </AppChrome>
  )
}

function ToolSheet({
  tool,
  variant,
  onClose,
}: {
  tool: ToolItem
  variant: 'mobile' | 'tablet'
  onClose: () => void
}) {
  return (
    <div className={`touch-tool is-${variant}`} role="dialog" aria-modal="true">
      {variant === 'mobile' ? <div className="touch-tool__handle" /> : null}
      <button type="button" className="touch-tool__close" onClick={onClose} aria-label="닫기">
        <X size={18} />
      </button>
      <img className="touch-tool__icon" src={tool.icon} alt="" />
      <h2>{tool.name}</h2>
      <p className="touch-tool__cat">{tool.category}</p>
      <p className="touch-tool__desc">{tool.description}</p>
      <p className="touch-tool__used">USED FOR</p>
      <ul>
        {tool.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
    </div>
  )
}

function PhoneApp({ onClose, variant }: { onClose: () => void; variant: 'mobile' | 'tablet' }) {
  const contact = dockActions.contact
  return (
    <AppChrome title="CONTACT" variant={variant} onClose={onClose}>
      <div className="touch-phone">
        <p>{contact.description}</p>
        <a href={`tel:${contact.phone}`}>{contact.phone}</a>
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
        {contact.qr ? <img src={contact.qr} alt="QR" className="touch-phone__qr" /> : null}
      </div>
    </AppChrome>
  )
}

function ResumeApp({ onClose, variant }: { onClose: () => void; variant: 'mobile' | 'tablet' }) {
  const resume = dockActions.resume
  return (
    <AppChrome title="RESUME" variant={variant} onClose={onClose}>
      <div className="touch-phone">
        <p>{resume.description}</p>
        <p className="touch-phone__file">{resume.fileName}</p>
        {resume.resumeUrl ? (
          <a href={resume.resumeUrl} target="_blank" rel="noopener noreferrer">
            Open PDF
          </a>
        ) : (
          <p className="is-muted">이력서 링크를 추가하면 열 수 있습니다.</p>
        )}
      </div>
    </AppChrome>
  )
}

export default function TouchApps({ app, variant, onClose }: TouchAppsProps) {
  if (app === 'home') return null

  if (app === 'projects') return <ProjectsApp variant={variant} onClose={onClose} />
  if (app === 'about') return <AboutApp variant={variant} onClose={onClose} />
  if (app === 'gallery') return <GalleryApp variant={variant} onClose={onClose} />
  if (app === 'phone') return <PhoneApp variant={variant} onClose={onClose} />
  if (app === 'resume') return <ResumeApp variant={variant} onClose={onClose} />

  if (app.startsWith('tool:')) {
    const id = app.slice(5)
    const tool = tools.find((t) => t.id === id)
    if (!tool) return null
    return (
      <div className="touch-tool-layer" onClick={onClose}>
        <div onClick={(e) => e.stopPropagation()}>
          <ToolSheet tool={tool} variant={variant} onClose={onClose} />
        </div>
      </div>
    )
  }

  return null
}
