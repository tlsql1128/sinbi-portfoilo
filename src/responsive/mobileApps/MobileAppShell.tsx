import { useEffect, useState, type ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'

type MobileAppShellProps = {
  title: string
  largeTitle?: boolean
  onClose: () => void
  onBack?: () => void
  backLabel?: string
  children: ReactNode
  footer?: ReactNode
  trailing?: ReactNode
  /** Optional content under the nav (search, filters) that scrolls away with page or sticks */
  subheader?: ReactNode
  className?: string
  transparentHeader?: boolean
}

/** Full-screen iOS sheet shared by mobile dock apps. */
export default function MobileAppShell({
  title,
  largeTitle = false,
  onClose,
  onBack,
  backLabel = '홈',
  children,
  footer,
  trailing,
  subheader,
  className = '',
  transparentHeader = false,
}: MobileAppShellProps) {
  const [entered, setEntered] = useState(false)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => setEntered(true), reduce ? 0 : 16)
    return () => window.clearTimeout(timer)
  }, [])

  const dismissApp = () => {
    if (leaving) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      onClose()
      return
    }
    setLeaving(true)
    window.setTimeout(onClose, 340)
  }

  const handleBack = () => {
    if (onBack) onBack()
    else dismissApp()
  }

  return (
    <div
      className={`mo-app${entered && !leaving ? ' is-in' : ''}${leaving ? ' is-out' : ''}${className ? ` ${className}` : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <header className={`mo-app__header${transparentHeader ? ' is-clear' : ''}${largeTitle ? ' is-large' : ''}`}>
        <div className="mo-app__nav">
          <button type="button" className="mo-app__back" onClick={handleBack}>
            <ChevronLeft size={22} strokeWidth={2.2} />
            <span>{backLabel}</span>
          </button>
          {!largeTitle ? <h1 className="mo-app__title">{title}</h1> : <span className="mo-app__title-spacer" />}
          <div className="mo-app__trailing">{trailing ?? <span className="mo-app__title-spacer" />}</div>
        </div>
        {largeTitle ? <h1 className="mo-app__large-title">{title}</h1> : null}
        {subheader}
      </header>
      <div className="mo-app__scroll">{children}</div>
      {footer ? <footer className="mo-app__footer">{footer}</footer> : null}
    </div>
  )
}
