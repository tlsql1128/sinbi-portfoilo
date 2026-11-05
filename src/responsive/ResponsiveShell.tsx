import HeroKV from '../components/HeroKV/HeroKV'
import MobileHome from './MobileHome'
import TabletHome from './TabletHome'
import { useDeviceType } from './useDeviceType'

type ResponsiveShellProps = {
  onChangeLanguage?: () => void
  onReplayIntro?: () => void
}

/**
 * Device branch only. Desktop renders the existing HeroKV unchanged.
 * Tablet / mobile use dedicated touch UIs so PC CSS/layout stay intact.
 *
 * Mobile must win whenever CSS `(max-width: 767px)` matches (phone frames ~402px).
 * Never fall through to HeroKV on that viewport — HeroKV's own 767 media queries
 * are only a leftover squeeze layout, not the real mobile product UI.
 */
export default function ResponsiveShell({ onChangeLanguage, onReplayIntro }: ResponsiveShellProps) {
  const device = useDeviceType()

  if (device === 'mobile') {
    return <MobileHome key="mobile-home" onChangeLanguage={onChangeLanguage} />
  }

  if (device === 'tablet') {
    return <TabletHome key="tablet-home" onChangeLanguage={onChangeLanguage} />
  }

  return <HeroKV key="desktop-home" onChangeLanguage={onChangeLanguage} onReplayIntro={onReplayIntro} />
}
