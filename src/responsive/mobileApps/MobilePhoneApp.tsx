import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronRight, Mail, MapPin, Phone } from 'lucide-react'
import { aboutMeData } from '../../data/aboutMe'
import { dockActions } from '../../data/dockActions'
import MobileAppShell from './MobileAppShell'

type MobilePhoneAppProps = {
  onClose: () => void
}

function KakaoIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 3.4C7.03 3.4 3 6.58 3 10.48c0 2.48 1.62 4.66 4.08 5.94-.13.48-.47 1.74-.54 2.02-.08.32.12.31.25.23.11-.07 1.72-1.17 2.28-1.55.62.09 1.26.14 1.93.14 4.97 0 9-3.18 9-7.08S16.97 3.4 12 3.4Z"
      />
    </svg>
  )
}

export default function MobilePhoneApp({ onClose }: MobilePhoneAppProps) {
  const profile = aboutMeData.profile
  const contact = dockActions.contact
  const phone = contact.phone?.trim() || ''
  const email = (profile.email || contact.email || '').trim()
  const location = profile.location?.trim() || ''
  const qr = contact.qr
  const blurb =
    aboutMeData.contact.blurb ||
    contact.description ||
    '프로젝트, 협업 또는 궁금한 점이 있다면 편하게 연락해 주세요.'

  const [qrOpen, setQrOpen] = useState(false)
  const titleId = useId()
  const scrollRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!qrOpen) return

    const previousBody = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const scrollEl = scrollRef.current
    const previousScroll = scrollEl?.style.overflow ?? ''
    if (scrollEl) scrollEl.style.overflow = 'hidden'

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setQrOpen(false)
    }
    window.addEventListener('keydown', onKey)

    return () => {
      document.body.style.overflow = previousBody
      if (scrollEl) scrollEl.style.overflow = previousScroll
      window.removeEventListener('keydown', onKey)
    }
  }, [qrOpen])

  return (
    <MobileAppShell title="연락처" onClose={onClose}>
      <div
        className="mo-phone"
        ref={(node) => {
          scrollRef.current = node?.closest('.mo-app__scroll') ?? null
        }}
      >
        <header className="mo-contact-intro">
          <span className="mo-contact-intro__icon" aria-hidden="true">
            <Phone size={22} strokeWidth={1.8} />
          </span>
          <p className="mo-contact-intro__eyebrow">CONTACT</p>
          <h2>연락하기</h2>
          <p className="mo-contact-intro__copy">{blurb}</p>
        </header>

        <ul className="mo-contact-list">
          {phone ? (
            <li>
              <a href={`tel:${phone}`} className="mo-contact-list__row">
                <span className="mo-contact-list__icon" aria-hidden="true">
                  <Phone size={18} strokeWidth={1.9} />
                </span>
                <span className="mo-contact-list__body">
                  <em>휴대폰</em>
                  <strong>{phone}</strong>
                </span>
                <ChevronRight size={18} strokeWidth={1.8} className="mo-contact-list__chevron" />
              </a>
            </li>
          ) : null}

          {email ? (
            <li>
              <a href={`mailto:${email}`} className="mo-contact-list__row">
                <span className="mo-contact-list__icon" aria-hidden="true">
                  <Mail size={18} strokeWidth={1.9} />
                </span>
                <span className="mo-contact-list__body">
                  <em>이메일</em>
                  <strong>{email}</strong>
                </span>
                <ChevronRight size={18} strokeWidth={1.8} className="mo-contact-list__chevron" />
              </a>
            </li>
          ) : null}

          {location ? (
            <li>
              <div className="mo-contact-list__row is-static">
                <span className="mo-contact-list__icon" aria-hidden="true">
                  <MapPin size={18} strokeWidth={1.9} />
                </span>
                <span className="mo-contact-list__body">
                  <em>지역</em>
                  <strong>{location}</strong>
                </span>
              </div>
            </li>
          ) : null}

          {qr ? (
            <li>
              <button
                type="button"
                className="mo-contact-list__row"
                onClick={() => setQrOpen(true)}
              >
                <span className="mo-contact-list__icon is-kakao" aria-hidden="true">
                  <KakaoIcon />
                </span>
                <span className="mo-contact-list__body">
                  <em>카카오톡</em>
                  <strong>QR코드로 연락하기</strong>
                </span>
                <ChevronRight size={18} strokeWidth={1.8} className="mo-contact-list__chevron" />
              </button>
            </li>
          ) : null}
        </ul>
      </div>

      {qrOpen && qr
        ? createPortal(
            <div
              className="mo-phone-qr"
              role="presentation"
              onClick={() => setQrOpen(false)}
            >
              <div
                className="mo-phone-qr__dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                onClick={(event) => event.stopPropagation()}
              >
                <h3 id={titleId}>카카오톡으로 연락하기</h3>
                <div className="mo-phone-qr__frame">
                  <img src={qr} alt="카카오톡 QR코드" />
                </div>
                <p>카카오톡에서 QR코드를 스캔해 주세요.</p>
                <button type="button" className="mo-phone-qr__close" onClick={() => setQrOpen(false)}>
                  닫기
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </MobileAppShell>
  )
}
