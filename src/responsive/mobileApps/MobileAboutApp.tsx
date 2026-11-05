import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Trophy } from 'lucide-react'
import { aboutMeData, aboutSectionVisible, type AboutSkillMeter } from '../../data/aboutMe'
import { projects } from '../../data/projects'
import MobileAppShell from './MobileAppShell'

type MobileAboutAppProps = {
  onClose: () => void
  onOpenProject: (projectId: string) => void
}

function categoryLabel(projectId?: string) {
  if (!projectId) return 'Project'
  const project = projects.find((item) => item.id === projectId)
  return project?.disciplines || 'UI/UX'
}

function SkillBars({ items }: { items: AboutSkillMeter[] }) {
  const rootRef = useRef<HTMLUListElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const node = rootRef.current
    if (!node) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          io.disconnect()
        }
      },
      { threshold: 0.25 },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [])

  return (
    <ul ref={rootRef} className={`mo-skill-list${visible ? ' is-on' : ''}`}>
      {items.map((skill) => (
        <li key={skill.name}>
          <div className="mo-skill-list__top">
            <span className="mo-skill-list__icon" aria-hidden="true">
              {skill.icon ? (
                <img src={skill.icon} alt="" />
              ) : (
                <em>{skill.monogram || skill.name.slice(0, 2)}</em>
              )}
            </span>
            <span className="mo-skill-list__meta">
              <strong>{skill.name}</strong>
              {skill.description ? <small>{skill.description}</small> : null}
            </span>
          </div>
          {typeof skill.level === 'number' ? (
            <div className="mo-skill-list__track" aria-hidden="true">
              <span style={{ width: visible ? `${skill.level}%` : '0%' }} />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

export default function MobileAboutApp({ onClose, onOpenProject }: MobileAboutAppProps) {
  const {
    profile,
    skills,
    experience,
    education,
    projectExperience,
    licenses,
    awards,
    learningGrowth,
  } = aboutMeData
  const [certSrc, setCertSrc] = useState<string | null>(null)

  const skillGroups = [
    { title: '디자인', items: skills.design },
    { title: '웹 퍼블리싱', items: skills.publishing },
    { title: '프론트엔드', items: skills.frontend },
    { title: 'AI 및 협업', items: skills.workflow },
  ] as const

  const featured = projectExperience.slice(0, 3)
  const timeline = [
    ...education.map((item) => ({
      id: `edu-${item.id}`,
      period: item.period,
      title: item.school,
      detail: [item.detail, item.status].filter(Boolean).join(' · '),
    })),
    ...experience.map((item) => ({
      id: `exp-${item.id}`,
      period: item.period,
      title: item.title,
      detail: [item.role, item.summary].filter(Boolean).join(' · '),
    })),
  ]

  return (
    <>
      <MobileAppShell title="About Me" onClose={onClose}>
        <div className="mo-about">
          <section className="mo-card mo-profile-card">
            <p className="mo-profile-card__label">PROFILE</p>
            <div className="mo-profile-card__row">
              <div className="mo-profile-card__info">
                <h2>{profile.nameKo}</h2>
                <p className="mo-profile-card__role">UI/UX Designer · Web Designer</p>
                {profile.headline ? <p className="mo-profile-card__headline">{profile.headline}</p> : null}
              </div>
              {profile.image ? (
                <div className="mo-profile-card__photo">
                  <img src={profile.image} alt={`${profile.nameKo} 프로필`} />
                </div>
              ) : null}
            </div>
          </section>

          <section className="mo-section">
            <h3>자기소개</h3>
            <div className="mo-card mo-about-copy">
              {profile.description.split(/\n\n+/).map((paragraph) => (
                <p key={paragraph.slice(0, 28)}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section className="mo-section">
            <h3>보유 기술</h3>
            {skillGroups.map((group) => (
              <div key={group.title} className="mo-card mo-skill-card">
                <h4>{group.title}</h4>
                <SkillBars items={group.items} />
              </div>
            ))}
          </section>

          {aboutSectionVisible('growth') && learningGrowth.timeline.length ? (
            <section className="mo-section">
              <h3>성장 과정</h3>
              {learningGrowth.intro ? <p className="mo-lead">{learningGrowth.intro}</p> : null}
              <ol className="mo-timeline">
                {learningGrowth.timeline.map((item) => (
                  <li key={item.title}>
                    <span className="mo-timeline__dot" />
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          <section className="mo-section">
            <h3>경험 및 교육</h3>
            <ol className="mo-timeline">
              {timeline.map((item) => (
                <li key={item.id}>
                  <span className="mo-timeline__dot" />
                  <div>
                    <time>{item.period}</time>
                    <strong>{item.title}</strong>
                    {item.detail ? <p>{item.detail}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {featured.length ? (
            <section className="mo-section">
              <h3>프로젝트 경험</h3>
              <ul className="mo-link-list">
                {featured.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={!item.projectId}
                      onClick={() => item.projectId && onOpenProject(item.projectId)}
                    >
                      {item.image ? (
                        <img src={item.image} alt="" />
                      ) : (
                        <span className="mo-link-list__fallback" />
                      )}
                      <span className="mo-link-list__body">
                        <strong>{item.title}</strong>
                        <em>{categoryLabel(item.projectId)}</em>
                        {item.summary?.[0] ? <small>{item.summary[0]}</small> : null}
                      </span>
                      <ChevronRight size={18} strokeWidth={1.8} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="mo-section">
            <h3>자격증 및 수상</h3>
            {licenses.map((item) => (
              <div key={item.id} className="mo-card mo-license-row">
                <strong>{item.name}</strong>
                <p>
                  {item.issuer} · {item.year}
                </p>
              </div>
            ))}
            {awards.map((item) => (
              <div key={item.id} className="mo-card mo-award-row">
                <div className="mo-award-row__icon" aria-hidden="true">
                  <Trophy size={18} strokeWidth={1.8} />
                </div>
                <div>
                  <strong>{item.name}</strong>
                  <p>
                    {item.projectName} · {item.date}
                  </p>
                </div>
                {item.certificateImage ? (
                  <button type="button" onClick={() => setCertSrc(item.certificateImage!)}>
                    <img src={item.certificateImage} alt="" />
                  </button>
                ) : (
                  <span />
                )}
              </div>
            ))}
          </section>
        </div>
      </MobileAppShell>

      {certSrc ? (
        <div className="mo-lightbox" onClick={() => setCertSrc(null)} role="presentation">
          <button type="button" className="mo-lightbox__close" onClick={() => setCertSrc(null)}>
            닫기
          </button>
          <img src={certSrc} alt="" onClick={(event) => event.stopPropagation()} />
        </div>
      ) : null}
    </>
  )
}
