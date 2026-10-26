/**
 * Convert gallery PNG/JPG/JPEG to WebP.
 * Scope: src/assets/images/gallery/** only. Never overwrites existing WebP.
 * After a successful convert (or when WebP already exists), deletes the raster original.
 *
 * Usage: node scripts/convert-gallery-images.mjs
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const GALLERY_ROOT = path.join(ROOT, 'src', 'assets', 'images', 'gallery')
const QUALITY = 85
const RASTER_EXT = new Set(['.png', '.jpg', '.jpeg'])

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await walk(full)))
    else files.push(full)
  }
  return files
}

function stemAndExt(filePath) {
  const ext = path.extname(filePath).toLowerCase()
  const stem = path.basename(filePath, path.extname(filePath))
  return { stem, ext }
}

/** Pick output path; avoid clobbering an existing WebP from a different source. */
function resolveOutputPath(filePath, siblingRasters) {
  const dir = path.dirname(filePath)
  const { stem, ext } = stemAndExt(filePath)
  const preferred = path.join(dir, `${stem}.webp`)
  const sameStem = siblingRasters.filter((f) => stemAndExt(f).stem === stem)

  if (sameStem.length > 1) {
    // e.g. 01-main.png + 01-main.jpg → 01-main.png.webp / 01-main.jpg.webp
    return path.join(dir, `${stem}${ext}.webp`)
  }
  return preferred
}

async function exists(filePath) {
  try {
    await fs.access(filePath)
    return true
  } catch {
    return false
  }
}

async function convertFile(filePath, outPath) {
  if (await exists(outPath)) return 'skip'

  await sharp(filePath)
    .rotate() // honour EXIF orientation
    .webp({ quality: QUALITY, alphaQuality: 100 })
    .toFile(outPath)

  return 'converted'
}

async function main() {
  let converted = 0
  let skipped = 0
  let removed = 0
  let failed = 0

  try {
    await fs.access(GALLERY_ROOT)
  } catch {
    console.log('[gallery:convert] No gallery folder — nothing to do.')
    return
  }

  const allFiles = await walk(GALLERY_ROOT)
  const rasters = allFiles.filter((f) => RASTER_EXT.has(path.extname(f).toLowerCase()))

  // Group by directory for collision checks
  const byDir = new Map()
  for (const file of rasters) {
    const dir = path.dirname(file)
    if (!byDir.has(dir)) byDir.set(dir, [])
    byDir.get(dir).push(file)
  }

  for (const [, files] of byDir) {
    for (const file of files) {
      const outPath = resolveOutputPath(file, files)
      const relIn = path.relative(ROOT, file)
      const relOut = path.relative(ROOT, outPath)
      try {
        const result = await convertFile(file, outPath)
        if (result === 'converted') {
          converted += 1
          console.log(`  ✓ ${relIn} → ${relOut}`)
        } else {
          skipped += 1
        }

        if (await exists(outPath)) {
          await fs.unlink(file)
          removed += 1
          console.log(`  ✂ removed ${relIn}`)
        }
      } catch (err) {
        failed += 1
        console.error(`  ✗ ${relIn}: ${err.message}`)
      }
    }
  }

  console.log(
    `[gallery:convert] done — converted ${converted}, skipped ${skipped}, removed ${removed}, failed ${failed}`,
  )
  if (failed > 0) process.exitCode = 1
}

main()
