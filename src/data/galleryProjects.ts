/**
 * Gallery project folders under src/assets/images/gallery/
 * Folder ids must match directory names (do not rename folders here).
 */

export type GalleryProjectId =
  | 'cheongyeon'
  | 'poppi'
  | 'sentinelarospace'
  | 'washfactory'

export type GalleryProjectDef = {
  id: GalleryProjectId
  /** Full name (info panel, search) */
  name: string
  /** Compact label for project tab bar */
  tabLabel: string
}

/** Display order when All Projects is selected */
export const GALLERY_PROJECT_ORDER: GalleryProjectId[] = [
  'cheongyeon',
  'poppi',
  'sentinelarospace',
  'washfactory',
]

export const GALLERY_PROJECTS: Record<GalleryProjectId, GalleryProjectDef> = {
  cheongyeon: { id: 'cheongyeon', name: 'Cheongyeon', tabLabel: 'Cheongyeon' },
  poppi: { id: 'poppi', name: 'POPPI', tabLabel: 'POPPI' },
  sentinelarospace: {
    id: 'sentinelarospace',
    name: 'Sentinel Aerospace',
    tabLabel: 'Sentinel',
  },
  washfactory: { id: 'washfactory', name: 'Wash Factory', tabLabel: 'Wash Factory' },
}

export const GALLERY_PROJECT_OPTIONS = GALLERY_PROJECT_ORDER.map((id) => GALLERY_PROJECTS[id])

/**
 * Optional per-item overrides. Key = `${projectId}/${filename}` (as shown in Gallery id).
 * Example: 'poppi/hero-02.webp': { tool: 'Photoshop', title: 'Hero 02' }
 */
export type GalleryItemMeta = {
  title?: string
  tool?: string
  duration?: string
  /** Prefer this image path key for a video thumbnail, e.g. 'poppi/hero-02.webp' */
  thumbnailId?: string
}

export const galleryItemMeta: Record<string, GalleryItemMeta> = {
  // Add manual metadata here when needed.
}
