import { useState } from 'react'
import { translations, type Language } from '../i18n/translations'
import { useI18n } from '../i18n/LanguageProvider'
import './LanguageScreen.css'

interface LanguageScreenProps {
  fadeIn?: boolean
  onBack: () => void
  onContinue: (language: Language) => void
}

function GlobeIcon() {
  return (
    <svg className="language-screen__globe" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="15" fill="none" stroke="currentColor" strokeWidth="1" />
      <ellipse cx="24" cy="24" rx="6.5" ry="15" fill="none" stroke="currentColor" strokeWidth="1" />
      <path
        d="M9 24h30M11.5 17.5h25M11.5 30.5h25"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  )
}

function BackArrow() {
  return (
    <svg className="language-screen__icon" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M12.5 8H4M7.5 4.5 4 8l3.5 3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="language-screen__check" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3.5 8.2 6.4 11.1 12.5 4.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ForwardArrow() {
  return (
    <svg className="language-screen__arrow" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M4 8h8M9 4.5 12.5 8 9 11.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function LanguageScreen({ fadeIn = false, onBack, onContinue }: LanguageScreenProps) {
  const { language } = useI18n()
  const [selected, setSelected] = useState<Language>(language)
  const copy = translations[selected]

  return (
    <section
      className={`language-screen${fadeIn ? ' is-entering' : ''}`}
      aria-labelledby="language-title"
    >
      <button type="button" className="language-screen__back" onClick={onBack}>
        <BackArrow />
        {copy.languageBack}
      </button>

      <div className="language-screen__body">
        <GlobeIcon />
        <h1 id="language-title" className="language-screen__title">
          {copy.languageTitle}
        </h1>
        <p className="language-screen__subtitle">Select your preferred language</p>
        <div className="language-screen__options" role="radiogroup" aria-labelledby="language-title">
          {(['ko', 'en'] as const).map((option) => {
            const isSelected = selected === option
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`language-screen__option${isSelected ? ' is-selected' : ''}`}
                onClick={() => setSelected(option)}
              >
                {option === 'ko' ? '한국어' : 'English'}
                {isSelected ? <CheckIcon /> : null}
              </button>
            )
          })}
        </div>
        <button type="button" className="language-screen__continue" onClick={() => onContinue(selected)}>
          {copy.languageContinue}
          <ForwardArrow />
        </button>
      </div>
    </section>
  )
}
