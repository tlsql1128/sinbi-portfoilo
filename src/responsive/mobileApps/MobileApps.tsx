import type { TouchAppId } from '../TouchApps'
import MobileAboutApp from './MobileAboutApp'
import MobileGalleryApp from './MobileGalleryApp'
import MobilePhoneApp from './MobilePhoneApp'
import MobileProjectsApp from './MobileProjectsApp'
import './mobileApps.css'

type MobileAppsProps = {
  app: TouchAppId
  projectId?: string | null
  onClose: () => void
  onOpenProject: (projectId: string) => void
}

/** Mobile-only dock apps. Tablet/PC continue to use TouchApps. */
export default function MobileApps({
  app,
  projectId = null,
  onClose,
  onOpenProject,
}: MobileAppsProps) {
  if (app === 'home') return null
  if (app === 'phone') return <MobilePhoneApp onClose={onClose} />
  if (app === 'about') {
    return <MobileAboutApp onClose={onClose} onOpenProject={onOpenProject} />
  }
  if (app === 'projects') {
    return <MobileProjectsApp onClose={onClose} initialProjectId={projectId} />
  }
  if (app === 'gallery') return <MobileGalleryApp onClose={onClose} />
  return null
}
