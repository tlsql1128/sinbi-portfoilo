/**
 * Slice tall landing screenshots into lightbox crops matching
 * thumbnail object-fit:cover + object-position center Y%.
 * Thumb aspect-ratio in CSS: 3 / 4.2
 */
import sharp from 'sharp'
import path from 'node:path'
import fs from 'node:fs'

const THUMB_ASPECT = 3 / 4.2 // width / height → visibleH = width / THUMB_ASPECT? 
// aspect-ratio: 3 / 4.2 means width/height = 3/4.2
// so height/width = 4.2/3
// visibleH (in source px when width-filling) = imageWidth * (4.2/3)

const HEIGHT_OVER_WIDTH = 4.2 / 3

const jobs = [
  {
    id: 'washfactory',
    source: 'src/assets/images/projects/full-washfactory.webp',
    outDir: 'src/assets/images/projects',
    slices: [
      { name: 'washfactory-hero', y: 0 },
      { name: 'washfactory-brand', y: 25 },
      { name: 'washfactory-startup', y: 50 },
      { name: 'washfactory-equipment', y: 75 },
      { name: 'washfactory-contact', y: 100 },
    ],
  },
]

async function sliceJob(job) {
  if (!fs.existsSync(job.source)) {
    console.error('missing', job.source)
    return
  }
  fs.mkdirSync(job.outDir, { recursive: true })
  const image = sharp(job.source)
  const meta = await image.metadata()
  const iw = meta.width
  const ih = meta.height
  if (!iw || !ih) throw new Error(`bad meta ${job.source}`)

  const visibleH = Math.min(ih, Math.round(iw * HEIGHT_OVER_WIDTH))
  const maxOffset = Math.max(0, ih - visibleH)

  console.log(job.id, `${iw}x${ih}`, `visibleH=${visibleH}`, `maxOffset=${maxOffset}`)

  for (const slice of job.slices) {
    const top = Math.round(maxOffset * (slice.y / 100))
    const out = path.join(job.outDir, `${slice.name}.webp`)
    await sharp(job.source)
      .extract({ left: 0, top, width: iw, height: visibleH })
      .webp({ quality: 90, effort: 4 })
      .toFile(out)
    console.log('  wrote', out, `y=${slice.y}% top=${top}`)
  }
}

for (const job of jobs) {
  await sliceJob(job)
}
