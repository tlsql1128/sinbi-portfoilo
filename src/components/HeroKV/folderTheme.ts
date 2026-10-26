import flowAbout from '../../assets/images/folders/flow-ab.webp'
import flowProjects from '../../assets/images/folders/flow-pr.webp'
import flAbout from '../../assets/images/folders/fl-ab.webp'
import flProjects from '../../assets/images/folders/fl-pr.webp'
import ovAbout from '../../assets/images/folders/ov-ab.webp'
import ovProjects from '../../assets/images/folders/ov-pr.webp'
import waAbout from '../../assets/images/folders/wa-ab.webp'
import waProjects from '../../assets/images/folders/wa-pr.webp'
import type { WallpaperId } from './wallpaper'

export type FolderIcons = {
  projects: string
  about: string
}

const FOLDER_BY_WALLPAPER: Record<WallpaperId, FolderIcons> = {
  /** 오브제 */
  classic: { projects: ovProjects, about: ovAbout },
  /** 플로우 */
  ribbon: { projects: flowProjects, about: flowAbout },
  /** 웨이브 */
  motion: { projects: waProjects, about: waAbout },
  /** 플라워 */
  flower: { projects: flProjects, about: flAbout },
}

export function folderIconsForWallpaper(id: WallpaperId): FolderIcons {
  return FOLDER_BY_WALLPAPER[id]
}
