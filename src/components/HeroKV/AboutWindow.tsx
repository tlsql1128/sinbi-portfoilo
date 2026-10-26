import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  Briefcase,
  Folder,
  GraduationCap,
  IdCard,
  Mail,
  Sparkles,
  UserRound,
} from 'lucide-react'
import {
  aboutMeData,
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
  license: IdCard,
  awards: Award,
  contact: Mail,
}

type AboutWindowProps = {
  isClosing: boolean
  wallpaperId: WallpaperId
  onClose: () => void
  onCloseComplete: () => void
}

function displayOrPlaceholder(value: string, placeholder: string) {
  const trimmed = value.trim()
  return trimmed || placeholder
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
  const hasLevel = typeof item.level === 'number' && item.level >= 0
  const level = hasLevel ? Math.min(100, Math.max(0, item.level as number)) : 0

  return (
    <li className="about-skill-meter">
      <div className="about-skill-meter__icon">
        <SkillIcon name={item.name} icon={item.icon} monogram={item.monogram} />
      </div>
      <div className="about-skill-meter__body">
        <div className="about-skill-meter__row">
          <span className="about-skill-meter__name">{item.name}</span>
          {hasLevel ? <span className="about-skill-meter__pct">{level}%</span> : null}
        </div>
        {hasLevel ? (
          <div className="about-skill-meter__track" aria-hidden="true">
            <span
              className={`about-skill-meter__fill${animate ? ' is-on' : ''}`}
              style={{ ['--skill-level' as string]: `${level}%` }}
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
}: AboutWindowProps) {
  const aboutFolderImage = folderIconsForWallpaper(wallpaperId).about
  const [activeId, setActiveId] = useState<AboutSectionId>('profile')
  const [skillsAnimated, setSkillsAnimated] = useState(false)
  const mainRef = useRef<HTMLDivElement>(null)
  const skillsSectionRef = useRef<HTMLElement | null>(null)
  const sectionRefs = useRef<Partial<Record<AboutSectionId, HTMLElement | null>>>({})
  const clickingRef = useRef(false)
  const clickTimerRef = useRef<number | null>(null)
  const skillsOnceRef = useRef(false)

  const requestClose = useCallback(() => {
    onClose()
  }, [onClose])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') requestClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [requestClose])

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
    const root = mainRef.current
    const target = skillsSectionRef.current
    if (!root || !target || skillsOnceRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((entry) => entry.isIntersecting && entry.intersectionRatio > 0.2)
        if (!hit || skillsOnceRef.current) return
        skillsOnceRef.current = true
        setSkillsAnimated(true)
        observer.disconnect()
      },
      { root, threshold: [0.2, 0.35] },
    )
    observer.observe(target)
    return () => observer.disconnect()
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

  const { profile, skills, experience, education, licenses, awards, contact } = aboutMeData
  const contactNum = aboutSectionVisible('awards') ? '07' : '06'

  const bindSection = (id: AboutSectionId) => (node: HTMLElement | null) => {
    sectionRefs.current[id] = node
    if (id === 'skills') skillsSectionRef.current = node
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
              {visibleAboutNavItems.map((item) => {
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
          </aside>

          <div className="projects-window__main about-window__main" ref={mainRef}>
            <div className="about-page">
              <section className="about-section" data-section="profile" ref={bindSection('profile')}>
                <header className="about-section__head">
                  <span className="about-section__num">01</span>
                  <span className="about-section__slash" aria-hidden="true">
                    /
                  </span>
                  <h3>PROFILE</h3>
                </header>
                <div className="about-profile">
                  <div className="about-profile__info">
                    <p className="about-profile__greeting">안녕하세요,</p>
                    <p className="about-profile__lead">
                      <span className="about-profile__role-inline">{profile.role}</span>
                      <br />
                      <span className="about-profile__name-ko">
                        {displayOrPlaceholder(profile.nameKo, '이름')}
                      </span>
                      <span className="about-profile__name-suffix">입니다.</span>
                    </p>
                    {profile.nameEn.trim() ? (
                      <p className="about-profile__name-en">{profile.nameEn}</p>
                    ) : null}
                    <p className="about-profile__desc">
                      {displayOrPlaceholder(
                        profile.description,
                        '자기소개를 입력하면 이 영역에 표시됩니다.',
                      )}
                    </p>
                    <div className="about-profile__divider" aria-hidden="true" />
                    <dl className="about-profile__meta">
                      <div>
                        <dt>E-MAIL</dt>
                        <dd>
                          {profile.email ? (
                            <a href={`mailto:${profile.email}`}>{profile.email}</a>
                          ) : (
                            <span className="is-muted">—</span>
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt>LOCATION</dt>
                        <dd>
                          {profile.location ? profile.location : <span className="is-muted">—</span>}
                        </dd>
                      </div>
                      <div>
                        <dt>GITHUB</dt>
                        <dd>
                          {profile.github ? (
                            <a href={profile.github} target="_blank" rel="noopener noreferrer">
                              {profile.github.replace(/^https?:\/\//, '')}
                            </a>
                          ) : (
                            <span className="is-muted">—</span>
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <div className="about-profile__media" aria-label="Profile image">
                    {profile.image ? (
                      <img src={profile.image} alt="" draggable={false} />
                    ) : (
                      <div className="about-profile__placeholder">
                        <span>PROFILE</span>
                        <span>IMAGE</span>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              <section className="about-section" data-section="skills" ref={bindSection('skills')}>
                <header className="about-section__head">
                  <span className="about-section__num">02</span>
                  <span className="about-section__slash" aria-hidden="true">
                    /
                  </span>
                  <h3>SKILLS</h3>
                </header>

                <div className="about-skills-grid">
                  <div className="about-skills__col">
                    <h4 className="about-skills__label">DESIGN</h4>
                    <ul className="about-skills__meters">
                      {skills.design.map((item) => (
                        <SkillMeterItem key={item.name} item={item} animate={skillsAnimated} />
                      ))}
                    </ul>
                  </div>
                  <div className="about-skills__col">
                    <h4 className="about-skills__label">PUBLISHING &amp; DEVELOPMENT</h4>
                    <ul className="about-skills__meters">
                      {skills.development.map((item) => (
                        <SkillMeterItem key={item.name} item={item} animate={skillsAnimated} />
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="about-skills__divider" aria-hidden="true" />

                <div className="about-skills__workflow">
                  <h4 className="about-skills__label">AI &amp; WORKFLOW</h4>
                  <ul className="about-skills__chips">
                    {skills.workflow.map((item) => (
                      <li key={item.name} className="about-skill-chip">
                        <div className="about-skill-chip__icon">
                          <SkillIcon name={item.name} icon={item.icon} monogram={item.monogram} />
                        </div>
                        <div className="about-skill-chip__text">
                          <span className="about-skill-chip__name">{item.name}</span>
                          {item.description ? (
                            <span className="about-skill-chip__desc">{item.description}</span>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              <section
                className="about-section"
                data-section="experience"
                ref={bindSection('experience')}
              >
                <header className="about-section__head">
                  <span className="about-section__num">03</span>
                  <span className="about-section__slash" aria-hidden="true">
                    /
                  </span>
                  <h3>EXPERIENCE</h3>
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
                  <span className="about-section__num">04</span>
                  <span className="about-section__slash" aria-hidden="true">
                    /
                  </span>
                  <h3>EDUCATION</h3>
                </header>
                {education.length > 0 ? (
                  <ul className="about-list">
                    {education.map((item) => (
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
                ) : (
                  <p className="about-empty">학력 / 교육 정보를 추가하면 이 영역에 표시됩니다.</p>
                )}
              </section>

              <section className="about-section" data-section="license" ref={bindSection('license')}>
                <header className="about-section__head">
                  <span className="about-section__num">05</span>
                  <span className="about-section__slash" aria-hidden="true">
                    /
                  </span>
                  <h3>LICENSE</h3>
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
                    <span className="about-section__num">06</span>
                    <span className="about-section__slash" aria-hidden="true">
                      /
                    </span>
                    <h3>AWARDS</h3>
                  </header>
                  <ul className="about-awards">
                    {awards.map((item) => (
                      <li key={item.id} className="about-awards__item">
                        <span className="about-awards__icon" aria-hidden="true">
                          <Award size={16} strokeWidth={1.7} />
                        </span>
                        <p className="about-awards__year">{item.year}</p>
                        <div className="about-awards__body">
                          <p className="about-awards__name">{item.name}</p>
                          {item.org ? <p className="about-awards__org">{item.org}</p> : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <section className="about-section" data-section="contact" ref={bindSection('contact')}>
                <header className="about-section__head">
                  <span className="about-section__num">{contactNum}</span>
                  <span className="about-section__slash" aria-hidden="true">
                    /
                  </span>
                  <h3>CONTACT</h3>
                </header>
                <p className="about-contact__headline">{contact.headline}</p>
                <p className="about-contact__blurb">
                  {displayOrPlaceholder(
                    contact.blurb,
                    '새로운 프로젝트와 협업을 기다립니다.',
                  )}
                </p>
                <div className="about-contact__divider" aria-hidden="true" />
                <ul className="about-contact">
                  {contact.links.map((item) => {
                    const ready = Boolean(item.value.trim())
                    const href =
                      item.href ||
                      (item.id === 'email' && item.value ? `mailto:${item.value}` : item.value)
                    return (
                      <li key={item.id}>
                        <span className="about-contact__label">{item.label}</span>
                        {ready && href ? (
                          <a
                            className="about-contact__link"
                            href={href}
                            {...(href.startsWith('mailto:')
                              ? {}
                              : { target: '_blank', rel: 'noopener noreferrer' })}
                          >
                            <span>{item.value}</span>
                            <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="about-contact__link is-muted">
                            <span>—</span>
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
