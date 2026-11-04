import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  Download,
  Folder,
  GraduationCap,
  IdCard,
  Layers,
  Mail,
  Sparkles,
  Sprout,
  Trophy,
  UserRound,
  X,
} from 'lucide-react'
import resumePdf from '../../assets/images/aboutme/pdf.pdf'
import {
  aboutMeData,
  aboutSectionTitles,
  aboutSectionVisible,
  visibleAboutNavItems,
  type AboutSectionId,
  type AboutSkillMeter,
} from '../../data/aboutMe'
import { folderIconsForWallpaper } from './folderTheme'
import type { WallpaperId } from './wallpaper'
import './ProjectsWindow.css'
import './AboutWindow.css'

const SECTION_ICONS: Record<AboutSectionId, typeof UserRound> = {
  profile: UserRound,
  skills: Sparkles,
  experience: Briefcase,
  education: GraduationCap,
  projects: Layers,
  license: IdCard,
  awards: Trophy,
  growth: Sprout,
  contact: Mail,
}

const SECTION_NUMBERS: AboutSectionId[] = [
  'profile',
  'growth',
  'skills',
  'experience',
  'education',
  'projects',
  'license',
  'awards',
]

const PC_NAV_ITEMS = SECTION_NUMBERS.filter(
  (id) => id !== 'contact' && aboutSectionVisible(id),
).map((id) => {
  const item = visibleAboutNavItems.find((nav) => nav.id === id)
  return item ?? { id, label: aboutSectionTitles[id] }
})

type AboutWindowProps = {
  isClosing: boolean
  wallpaperId: WallpaperId
  onClose: () => void
  onCloseComplete: () => void
  onOpenProject?: (id: string) => void
}

function sectionNumber(id: AboutSectionId) {
  const visible = SECTION_NUMBERS.filter((item) => aboutSectionVisible(item))
  const index = visible.indexOf(id)
  return String(index + 1).padStart(2, '0')
}

function SkillIcon({
  name,
  icon,
  monogram,
}: {
  name: string
  icon?: string
  monogram?: string
}) {
  if (icon) {
    return <img className="about-skill__icon-img" src={icon} alt="" draggable={false} />
  }
  return (
    <span className="about-skill__monogram" aria-hidden="true">
      {monogram || name.slice(0, 2)}
    </span>
  )
}

function SkillMeterItem({
  item,
  animate,
}: {
  item: AboutSkillMeter
  animate: boolean
}) {
  const hasLevel = typeof item.level === 'number' && Number.isFinite(item.level)
  const level = hasLevel ? Math.min(100, Math.max(0, item.level as number)) : null

  return (
    <li className="about-skill-meter">
      <div className="about-skill-meter__icon">
        <SkillIcon name={item.name} icon={item.icon} monogram={item.monogram} />
      </div>
      <div className="about-skill-meter__body">
        <div className="about-skill-meter__row">
          <span className="about-skill-meter__name">{item.name}</span>
          {level !== null ? <span className="about-skill-meter__pct">{level}%</span> : null}
        </div>
        {item.description ? <p className="about-skill-meter__desc">{item.description}</p> : null}
        {level !== null ? (
          <div
            className="about-skill-meter__track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={level}
            aria-label={`${item.name} 숙련도 ${level}%`}
          >
            <span
              className={`about-skill-meter__fill${animate ? ' is-on' : ''}`}
              style={{ width: `${level}%` }}
            />
          </div>
        ) : null}
      </div>
    </li>
  )
}

export default function AboutWindow({
  isClosing,
  wallpaperId,
  onClose,
  onCloseComplete,
  onOpenProject,
}: AboutWindowProps) {
  const aboutFolderImage = folderIconsForWallpaper(wallpaperId).about
  const [activeId, setActiveId] = useState<AboutSectionId>('profile')
  const [skillsAnimated, setSkillsAnimated] = useState(false)
  const [certificatePreview, setCertificatePreview] = useState<string | null>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const sectionRefs = useRef<Partial<Record<AboutSectionId, HTMLElement | null>>>({})
  const clickingRef = useRef(false)
  const clickTimerRef = useRef<number | null>(null)
  const skillsOnceRef = useRef(false)

  const requestClose = useCallback(() => {
    onClose()
  }, [onClose])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (certificatePreview) {
        setCertificatePreview(null)
        return
      }
      requestClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [certificatePreview, requestClose])

  useEffect(() => {
    if (!isClosing) return
    const timer = window.setTimeout(onCloseComplete, 360)
    return () => window.clearTimeout(timer)
  }, [isClosing, onCloseComplete])

  useEffect(() => {
    return () => {
      if (clickTimerRef.current) window.clearTimeout(clickTimerRef.current)
    }
  }, [])

  useEffect(() => {
    const root = mainRef.current
    if (!root) return

    let observer: IntersectionObserver | null = null
    const frame = window.requestAnimationFrame(() => {
      const sections = visibleAboutNavItems
        .map((item) => sectionRefs.current[item.id])
        .filter((node): node is HTMLElement => Boolean(node))
      if (sections.length === 0) return

      observer = new IntersectionObserver(
        (entries) => {
          if (clickingRef.current) return
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
          const top = visible[0]
          if (!top?.target) return
          const id = (top.target as HTMLElement).dataset.section as AboutSectionId | undefined
          if (id) setActiveId(id)
        },
        {
          root,
          rootMargin: '-10% 0px -58% 0px',
          threshold: [0.08, 0.2, 0.35, 0.5],
        },
      )
      sections.forEach((section) => observer?.observe(section))
    })

    return () => {
      window.cancelAnimationFrame(frame)
      observer?.disconnect()
    }
  }, [])

  useEffect(() => {
    if (skillsOnceRef.current) return

    const reveal = () => {
      if (skillsOnceRef.current) return
      skillsOnceRef.current = true
      setSkillsAnimated(true)
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reveal()
      return
    }

    /* Animate on open; inline width already shows the final level if this never runs. */
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(reveal)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [])

  const scrollToSection = (id: AboutSectionId) => {
    const root = mainRef.current
    const target = sectionRefs.current[id]
    if (!root || !target) return

    clickingRef.current = true
    setActiveId(id)
    if (clickTimerRef.current) window.clearTimeout(clickTimerRef.current)

    const top =
      target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - 8
    root.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })

    clickTimerRef.current = window.setTimeout(() => {
      clickingRef.current = false
    }, 650)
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
  } = aboutMeData

  const featuredEducation = education.filter((item) => item.featured)
  const otherEducation = education.filter((item) => !item.featured)

  const bindSection = (id: AboutSectionId) => (node: HTMLElement | null) => {
    sectionRefs.current[id] = node
  }

  return (
    <div className="projects-window about-window">
      <div className={`projects-window__overlay${isClosing ? ' is-closing' : ''}`} />
      <div
        className={`projects-window__frame${isClosing ? ' is-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="About Me"
        onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget) return
          if (event.animationName === 'projects-window-out') onCloseComplete()
        }}
      >
        <header className="projects-window__toolbar">
          <div className="projects-window__toolbar-nav">
            <div className="projects-window__lights">
              <button
                type="button"
                className="projects-window__light is-red"
                aria-label="닫기"
                onClick={requestClose}
              />
              <button type="button" className="projects-window__light is-yellow" disabled aria-hidden="true" />
              <button type="button" className="projects-window__light is-green" disabled aria-hidden="true" />
            </div>
          </div>
          <div className="projects-window__toolbar-title">
            <p className="projects-window__crumb">
              <Folder size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>ABOUT ME</span>
            </p>
          </div>
          <div className="projects-window__tools about-window__tools-spacer" aria-hidden="true" />
        </header>

        <div className="projects-window__body">
          <aside className="projects-window__sidebar">
            <div className="projects-folder-preview">
              {aboutFolderImage ? (
                <img src={aboutFolderImage} alt="About Me folder" draggable={false} />
              ) : null}
            </div>
            <h2 className="projects-window__side-title">ABOUT ME</h2>
            <p className="projects-window__side-copy">Personal Profile</p>
            <ul className="projects-window__categories">
              {PC_NAV_ITEMS.map((item) => {
                const Icon = SECTION_ICONS[item.id]
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={activeId === item.id ? 'is-active' : ''}
                      onClick={() => scrollToSection(item.id)}
                    >
                      <Icon size={13} strokeWidth={1.8} aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <a
              className="about-window__resume-link"
              href={resumePdf}
              download="최신비_이력서.pdf"
            >
              <Download size={13} strokeWidth={1.8} aria-hidden="true" />
              <span>이력서 PDF 다운로드</span>
            </a>
          </aside>

          <div className="projects-window__main about-window__main" ref={mainRef}>
            <div className="about-page">
              <section className="about-section" data-section="profile" ref={bindSection('profile')}>
                <header className="about-section__head">
                  <span className="about-section__num">{sectionNumber('profile')}</span>
                  <span className="about-section__slash" aria-hidden="true">
                    /
                  </span>
                  <h3>{aboutSectionTitles.profile}</h3>
                </header>
                <div className="about-profile">
                  <div className="about-profile__info">
                    <p className="about-profile__role-inline">{profile.role}</p>
                    {profile.nameKo.trim() ? (
                      <h4 className="about-profile__name-ko">{profile.nameKo}</h4>
                    ) : null}
                    {profile.nameEn.trim() ? (
                      <p className="about-profile__name-en">{profile.nameEn}</p>
                    ) : null}
                    {profile.headline.trim() ? (
                      <p className="about-profile__headline">{profile.headline}</p>
                    ) : null}
                    <div className="about-profile__desc">
                      {profile.description.trim()
                        ? profile.description.split(/\n\n+/).map((paragraph) => (
                            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                          ))
                        : (
                            <p>자기소개를 입력하면 이 영역에 표시됩니다.</p>
                          )}
                    </div>
                    <div className="about-profile__divider" aria-hidden="true" />
                    <dl className="about-profile__meta">
                      <div>
                        <dt>이메일</dt>
                        <dd>
                          {profile.email ? (
                            <a href={`mailto:${profile.email}`}>{profile.email}</a>
                          ) : (
                            <span className="is-muted">—</span>
                          )}
                        </dd>
                      </div>
                      {profile.github.trim() ? (
                        <div>
                          <dt>GitHub</dt>
                          <dd>
                            <a href={profile.github} target="_blank" rel="noopener noreferrer">
                              {profile.github.replace(/^https?:\/\//, '')}
                            </a>
                          </dd>
                        </div>
                      ) : null}
                      <div>
                        <dt>지역</dt>
                        <dd>
                          {profile.location ? profile.location : <span className="is-muted">—</span>}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="about-profile__media" aria-label="Profile image">
                    {profile.image ? (
                      <img src={profile.image} alt={`${profile.nameKo || 'Profile'}`} draggable={false} />
                    ) : (
                      <div className="about-profile__placeholder">
                        <span>프로필</span>
                        <span>이미지</span>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {aboutSectionVisible('growth') ? (
                <section className="about-section" data-section="growth" ref={bindSection('growth')}>
                  <header className="about-section__head">
                    <span className="about-section__num">{sectionNumber('growth')}</span>
                    <span className="about-section__slash" aria-hidden="true">
                      /
                    </span>
                    <h3>{aboutSectionTitles.growth}</h3>
                  </header>
                  <div className="about-growth">
                    {learningGrowth.intro.trim() ? (
                      <p className="about-growth__intro">{learningGrowth.intro}</p>
                    ) : null}
                    <ol className="about-growth__timeline">
                      {learningGrowth.timeline.map((step, index) => (
                        <li key={step.title} className="about-growth__step">
                          <span className="about-growth__marker" aria-hidden="true">
                            <span className="about-growth__dot" />
                          </span>
                          <div className="about-growth__step-body">
                            <p className="about-growth__step-index">
                              STEP {String(index + 1).padStart(2, '0')}
                            </p>
                            <h4 className="about-growth__step-title">{step.title}</h4>
                            <p className="about-growth__step-copy">{step.body}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                </section>
              ) : null}

              <section className="about-section" data-section="skills" ref={bindSection('skills')}>
                <header className="about-section__head">
                  <span className="about-section__num">{sectionNumber('skills')}</span>
                  <span className="about-section__slash" aria-hidden="true">
                    /
                  </span>
                  <h3>{aboutSectionTitles.skills}</h3>
                </header>

                <div className="about-skills-grid about-skills-grid--two">
                  <div className="about-skills__col">
                    <h4 className="about-skills__label">디자인</h4>
                    <ul className="about-skills__meters">
                      {skills.design.map((item) => (
                        <SkillMeterItem key={item.name} item={item} animate={skillsAnimated} />
                      ))}
                    </ul>

                    <h4 className="about-skills__label about-skills__label--spaced">웹 퍼블리싱</h4>
                    <ul className="about-skills__meters">
                      {skills.publishing.map((item) => (
                        <SkillMeterItem key={item.name} item={item} animate={skillsAnimated} />
                      ))}
                    </ul>
                  </div>

                  <div className="about-skills__col">
                    <h4 className="about-skills__label">프론트엔드</h4>
                    <ul className="about-skills__meters">
                      {skills.frontend.map((item) => (
                        <SkillMeterItem key={item.name} item={item} animate={skillsAnimated} />
                      ))}
                    </ul>

                    <h4 className="about-skills__label about-skills__label--spaced">AI 및 협업 도구</h4>
                    <ul className="about-skills__meters">
                      {skills.workflow.map((item) => (
                        <SkillMeterItem key={item.name} item={item} animate={skillsAnimated} />
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              <section
                className="about-section"
                data-section="experience"
                ref={bindSection('experience')}
              >
                <header className="about-section__head">
                  <span className="about-section__num">{sectionNumber('experience')}</span>
                  <span className="about-section__slash" aria-hidden="true">
                    /
                  </span>
                  <h3>{aboutSectionTitles.experience}</h3>
                </header>
                {experience.length > 0 ? (
                  <ul className="about-exp">
                    {experience.map((item) => (
                      <li key={item.id} className="about-exp__item">
                        <p className="about-exp__period">{item.period}</p>
                        <div className="about-exp__rail" aria-hidden="true">
                          <span className="about-exp__dot" />
                          <span className="about-exp__line" />
                        </div>
                        <div className="about-exp__body">
                          <p className="about-exp__title">{item.title}</p>
                          {item.role ? <p className="about-exp__role">{item.role}</p> : null}
                          {item.summary ? <p className="about-exp__summary">{item.summary}</p> : null}
                          {item.competencies && item.competencies.length > 0 ? (
                            <ul className="about-exp__tags">
                              {item.competencies.map((tag) => (
                                <li key={tag}>{tag}</li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="about-empty">경력 정보를 추가하면 이 영역에 표시됩니다.</p>
                )}
              </section>

              <section
                className="about-section"
                data-section="education"
                ref={bindSection('education')}
              >
                <header className="about-section__head">
                  <span className="about-section__num">{sectionNumber('education')}</span>
                  <span className="about-section__slash" aria-hidden="true">
                    /
                  </span>
                  <h3>{aboutSectionTitles.education}</h3>
                </header>

                {featuredEducation.map((item) => (
                  <article key={item.id} className="about-edu is-featured">
                    <p className="about-edu__period">{item.period}</p>
                    <div className="about-edu__body">
                      <p className="about-edu__eyebrow">주요 교육과정</p>
                      <h4 className="about-edu__school">{item.school}</h4>
                      {item.detail ? <p className="about-edu__course">{item.detail}</p> : null}
                      {item.highlights && item.highlights.length > 0 ? (
                        <ul className="about-edu__list">
                          {item.highlights.map((line) => (
                            <li key={line}>{line}</li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </article>
                ))}

                {otherEducation.length > 0 ? (
                  <ul className="about-list about-list--compact">
                    {otherEducation.map((item) => (
                      <li key={item.id} className="about-list__item">
                        <p className="about-list__period">{item.period}</p>
                        <div className="about-list__body">
                          <p className="about-list__title">{item.school}</p>
                          {item.detail ? <p className="about-list__sub">{item.detail}</p> : null}
                          {item.status ? <p className="about-list__status">{item.status}</p> : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {education.length === 0 ? (
                  <p className="about-empty">학력 / 교육 정보를 추가하면 이 영역에 표시됩니다.</p>
                ) : null}
              </section>

              {aboutSectionVisible('projects') ? (
                <section
                  className="about-section"
                  data-section="projects"
                  ref={bindSection('projects')}
                >
                  <header className="about-section__head">
                    <span className="about-section__num">{sectionNumber('projects')}</span>
                    <span className="about-section__slash" aria-hidden="true">
                      /
                    </span>
                    <h3>{aboutSectionTitles.projects}</h3>
                  </header>
                  <ul className="about-project">
                    {projectExperience.map((item) => (
                      <li
                        key={item.id}
                        className={`about-project__item${item.image ? '' : ' is-text-only'}`}
                      >
                        {item.image ? (
                          <div className="about-project__media">
                            <img src={item.image} alt="" draggable={false} loading="lazy" />
                          </div>
                        ) : null}
                        <div className="about-project__body">
                          <div className="about-project__title-row">
                            <p className="about-project__title">
                              <span className="about-project__title-text">{item.title}</span>
                              {item.awardBadge ? (
                                <span
                                  className="about-project__award"
                                  title={item.awardBadge}
                                  tabIndex={0}
                                  aria-label={item.awardBadge}
                                >
                                  <Trophy size={15} strokeWidth={1.8} aria-hidden="true" />
                                </span>
                              ) : null}
                            </p>
                          </div>
                          <p className="about-project__role">{item.role}</p>
                          {item.summary.map((paragraph) => (
                            <p key={paragraph.slice(0, 28)} className="about-project__summary">
                              {paragraph}
                            </p>
                          ))}
                          {item.keywords.length > 0 ? (
                            <ul className="about-project__keywords">
                              {item.keywords.map((keyword) => (
                                <li key={keyword}>{keyword}</li>
                              ))}
                            </ul>
                          ) : null}
                          {item.projectId && onOpenProject ? (
                            <button
                              type="button"
                              className="about-project__link"
                              onClick={() => onOpenProject(item.projectId as string)}
                            >
                              <span>프로젝트 보기</span>
                              <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
                            </button>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <section className="about-section" data-section="license" ref={bindSection('license')}>
                <header className="about-section__head">
                  <span className="about-section__num">{sectionNumber('license')}</span>
                  <span className="about-section__slash" aria-hidden="true">
                    /
                  </span>
                  <h3>{aboutSectionTitles.license}</h3>
                </header>
                {licenses.length > 0 ? (
                  <ul className="about-license">
                    {licenses.map((item) => (
                      <li key={item.id} className="about-license__item">
                        <span className="about-license__icon" aria-hidden="true">
                          <BadgeCheck size={18} strokeWidth={1.7} />
                        </span>
                        <div className="about-license__body">
                          <p className="about-license__name">{item.name}</p>
                          {item.issuer ? <p className="about-license__issuer">{item.issuer}</p> : null}
                        </div>
                        <p className="about-license__year">{item.year}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="about-empty">자격증 정보를 추가하면 이 영역에 표시됩니다.</p>
                )}
              </section>

              {aboutSectionVisible('awards') ? (
                <section className="about-section" data-section="awards" ref={bindSection('awards')}>
                  <header className="about-section__head">
                    <span className="about-section__num">{sectionNumber('awards')}</span>
                    <span className="about-section__slash" aria-hidden="true">
                      /
                    </span>
                    <h3>{aboutSectionTitles.awards}</h3>
                  </header>
                  <ul className="about-award-list">
                    {awards.map((item) => (
                      <li key={item.id} className="about-award-list__item">
                        {item.certificateImage ? (
                          <button
                            type="button"
                            className="about-award-list__thumb"
                            onClick={() => setCertificatePreview(item.certificateImage as string)}
                            aria-label={`${item.projectName} 상장 크게 보기`}
                          >
                            <img
                              src={item.certificateImage}
                              alt={`${item.projectName} 상장`}
                              draggable={false}
                              loading="lazy"
                            />
                          </button>
                        ) : (
                          <span className="about-award-list__icon" aria-hidden="true">
                            <Trophy size={18} strokeWidth={1.7} />
                          </span>
                        )}
                        <div className="about-award-list__body">
                          <div className="about-award-list__top">
                            <p className="about-award-list__name">{item.name}</p>
                          </div>
                          <p className="about-award-list__project">{item.projectName}</p>
                          <p className="about-award-list__type">{item.projectType}</p>
                          <p className="about-award-list__meta">
                            {item.org} · {item.date}
                          </p>
                          <p className="about-award-list__meta">팀명 {item.teamName}</p>
                          <p className="about-award-list__summary">{item.summary}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {certificatePreview ? (
        <div
          className="about-cert-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="상장 미리보기"
          onClick={() => setCertificatePreview(null)}
        >
          <button
            type="button"
            className="about-cert-lightbox__close"
            aria-label="닫기"
            onClick={() => setCertificatePreview(null)}
          >
            <X size={18} strokeWidth={1.8} />
          </button>
          <img
            src={certificatePreview}
            alt="상장"
            className="about-cert-lightbox__image"
            draggable={false}
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      ) : null}
    </div>
  )
}
