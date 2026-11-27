import {
  GALLERY_PROJECT_ORDER,
  GALLERY_PROJECTS,
  galleryItemMeta,
  type GalleryProjectId,
} from './galleryProjects'

export type GalleryItemType = 'image' | 'video'

export type GalleryItem = {
  id: string
  project: GalleryProjectId
  projectName: string
  title: string
  type: GalleryItemType
  src: string
  thumbnail: string
  /** Present only when set in galleryItemMeta */
  tool?: string
  duration?: string
}

export type GalleryFilter = 'all' | 'images' | 'videos'
export type GalleryProjectFilter = 'all' | GalleryProjectId

type AssetModule = string | { default: string }

const IMAGE_RE = /\.webp$/i
const VIDEO_RE = /\.(mp4|webm)$/i
const PROJECT_IDS = new Set<string>(GALLERY_PROJECT_ORDER)

/**
 * Eager glob of gallery media. Images: WebP only (PNG/JPG stay as archive originals).
 * Videos: mp4 / webm.
 */
const galleryModules = import.meta.glob<AssetModule>(
  '../assets/images/gallery/*/*.{webp,mp4,webm}',
  { eager: true, import: 'default' },
)

function resolveUrl(mod: AssetModule): string {
  return typeof mod === 'string' ? mod : mod.default
}

function naturalCompare(a: string, b: string) {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
}

function parseGalleryPath(globKey: string): {
  project: GalleryProjectId
  fileName: string
  baseName: string
  ext: string
} | null {
  // globKey e.g. ../assets/images/gallery/poppi/hero-02.webp
  const normalized = globKey.replace(/\\/g, '/')
  const match = normalized.match(/\/gallery\/([^/]+)\/([^/]+)$/)
  if (!match) return null
  const [, project, fileName] = match
  if (!PROJECT_IDS.has(project)) return null
  const dot = fileName.lastIndexOf('.')
  const baseName = dot > 0 ? fileName.slice(0, dot) : fileName
  const ext = dot > 0 ? fileName.slice(dot).toLowerCase() : ''
  return { project: project as GalleryProjectId, fileName, baseName, ext }
}

type RawEntry = {
  id: string
  project: GalleryProjectId
  fileName: string
  baseName: string
  type: GalleryItemType
  src: string
}

function videoRank(ext: string) {
  // Prefer webm when both formats share a basename; otherwise keep mp4.
  if (ext === '.webm') return 0
  if (ext === '.mp4') return 1
  return 9
}

function collectRawEntries(): RawEntry[] {
  const entries: RawEntry[] = []
  const seen = new Set<string>()
  const videoByKey = new Map<string, RawEntry & { rank: number }>()

  for (const [key, mod] of Object.entries(galleryModules)) {
    const parsed = parseGalleryPath(key)
    if (!parsed) continue
    const { project, fileName, baseName, ext } = parsed
    const isImage = IMAGE_RE.test(ext)
    const isVideo = VIDEO_RE.test(ext)
    if (!isImage && !isVideo) continue

    const id = `${project}/${fileName}`
    if (seen.has(id)) continue
    seen.add(id)

    const entry: RawEntry = {
      id,
      project,
      fileName,
      baseName,
      type: isVideo ? 'video' : 'image',
      src: resolveUrl(mod),
    }

    if (isVideo) {
      const dedupeKey = `${project}/${baseName}`
      const rank = videoRank(ext)
      const prev = videoByKey.get(dedupeKey)
      if (!prev || rank < prev.rank) {
        videoByKey.set(dedupeKey, { ...entry, rank })
      }
      continue
    }

    entries.push(entry)
  }

  for (const { rank: _rank, ...entry } of videoByKey.values()) {
    entries.push(entry)
  }

  return entries
}

function buildUrlIndex(entries: RawEntry[]) {
  const byId = new Map<string, string>()
  for (const entry of entries) byId.set(entry.id, entry.src)
  return byId
}

function resolveVideoThumbnail(
  entry: RawEntry,
  urlById: Map<string, string>,
  metaThumbId?: string,
): string {
  if (metaThumbId && urlById.has(metaThumbId)) return urlById.get(metaThumbId)!

  const candidates = [
    `${entry.project}/${entry.baseName}.webp`,
    `${entry.project}/${entry.baseName}-thumb.webp`,
    `${entry.project}/${entry.baseName}-poster.webp`,
  ]
  for (const id of candidates) {
    if (urlById.has(id)) return urlById.get(id)!
  }
  return ''
}

function buildGalleryItems(): GalleryItem[] {
  const raw = collectRawEntries()
  const urlById = buildUrlIndex(raw)
  const projectRank = new Map(GALLERY_PROJECT_ORDER.map((id, index) => [id, index]))

  const items: GalleryItem[] = raw.map((entry) => {
    const meta = galleryItemMeta[entry.id]
    const projectName = GALLERY_PROJECTS[entry.project].name
    const thumbnail =
      entry.type === 'image'
        ? entry.src
        : resolveVideoThumbnail(entry, urlById, meta?.thumbnailId)

    return {
      id: entry.id,
      project: entry.project,
      projectName,
      title: meta?.title ?? entry.baseName,
      type: entry.type,
      src: entry.src,
      thumbnail,
      ...(meta?.tool ? { tool: meta.tool } : {}),
      ...(meta?.duration ? { duration: meta.duration } : {}),
    }
  })

  items.sort((a, b) => {
    const rankA = projectRank.get(a.project) ?? 99
    const rankB = projectRank.get(b.project) ?? 99
    if (rankA !== rankB) return rankA - rankB
    return naturalCompare(a.id, b.id)
  })

  return items
}

export const galleryItems: GalleryItem[] = buildGalleryItems()

/**
 * Visitor-facing description for alt / aria-label. Never uses `item.title`, which falls back to
 * the stored file name (e.g. "event-banner6") when no title is set in galleryItemMeta.
 */
export function galleryItemLabel(item: GalleryItem, position?: number) {
  const kind = item.type === 'video' ? '영상' : '이미지'
  return position && position > 0
    ? `${item.projectName} 프로젝트 ${kind} ${position}`
    : `${item.projectName} 프로젝트 ${kind}`
}

export function filterGalleryItems(items: GalleryItem[], filter: GalleryFilter) {
  if (filter === 'images') return items.filter((item) => item.type === 'image')
  if (filter === 'videos') return items.filter((item) => item.type === 'video')
  return items
}

export function filterGalleryByProject(items: GalleryItem[], project: GalleryProjectFilter) {
  if (project === 'all') return items
  return items.filter((item) => item.project === project)
}

export function searchGalleryItems(items: GalleryItem[], query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return items
  return items.filter((item) => {
    const hay = [item.title, item.projectName, item.tool ?? '', item.project]
      .join(' ')
      .toLowerCase()
    return hay.includes(q)
  })
}
