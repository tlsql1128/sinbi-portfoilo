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
 */
export default function ResponsiveShell({ onChangeLanguage, onReplayIntro }: ResponsiveShellProps) {
  const device = useDeviceType()

  if (device === 'mobile') {
    return <MobileHome onChangeLanguage={onChangeLanguage} />
  }

  if (device === 'tablet') {
    return <TabletHome onChangeLanguage={onChangeLanguage} />
  }

  return <HeroKV onChangeLanguage={onChangeLanguage} onReplayIntro={onReplayIntro} />
}
