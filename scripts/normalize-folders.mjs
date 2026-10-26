import sharp from 'sharp'
import path from 'path'
import fs from 'fs'

const DIR = 'src/assets/images/folders'
const ORIG = path.join(DIR, '_original')
const CANVAS = 512
const TARGET_FRONT = 400
const BOTTOM_PAD = 28
const ALPHA = 16

fs.mkdirSync(ORIG, { recursive: true })

const files = fs
  .readdirSync(DIR)
  .filter(
    (f) =>
      f.endsWith('.webp') &&
      /^(fl|ov|flow|wa)-(pr|ab)\.webp$/.test(f),
  )
  .sort()

async function loadRaw(filePath) {
  const { data, info } = await sharp(filePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return { data, width: info.width, height: info.height, channels: info.channels }
}

function measure(raw) {
  const { data, width, height, channels } = raw
  const rowL = new Array(height).fill(width)
  const rowR = new Array(height).fill(-1)
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * channels + channels - 1] > ALPHA) {
        if (x < rowL[y]) rowL[y] = x
        if (x > rowR[y]) rowR[y] = x
        if (x < minX) minX = x
        if (y < minY) minY = y
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
    }
  }
  let frontW = 0
  const y0 = minY + Math.floor((maxY - minY) * 0.5)
  for (let y = y0; y <= maxY; y++) {
    if (rowR[y] < 0) continue
    frontW = Math.max(frontW, rowR[y] - rowL[y] + 1)
  }
  let bodyTop = minY
  let streak = 0
  for (let y = maxY; y >= minY; y--) {
    const span = rowR[y] >= 0 ? rowR[y] - rowL[y] + 1 : 0
    if (span >= frontW * 0.88) {
      bodyTop = y
      streak = 0
    } else if (y < maxY - Math.floor((maxY - minY) * 0.25)) {
      streak++
      if (streak >= 4) break
    }
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    cw: maxX - minX + 1,
    ch: maxY - minY + 1,
    frontW,
    bodyH: maxY - bodyTop + 1,
  }
}

const before = []
const after = []

for (const file of files) {
  const srcPath = path.join(DIR, file)
  const backup = path.join(ORIG, file)
  if (!fs.existsSync(backup)) fs.copyFileSync(srcPath, backup)

  const raw = await loadRaw(backup)
  const m = measure(raw)
  before.push({
    file,
    frontW: m.frontW,
    bodyH: m.bodyH,
    content: `${m.cw}x${m.ch}`,
    canvas: `${raw.width}x${raw.height}`,
  })

  let scale = TARGET_FRONT / m.frontW
  let tw = Math.round(m.cw * scale)
  let th = Math.round(m.ch * scale)
  const maxW = CANVAS - 24
  const maxH = CANVAS - BOTTOM_PAD - 12
  if (tw > maxW || th > maxH) {
    const s2 = Math.min(maxW / tw, maxH / th)
    scale *= s2
    tw = Math.round(m.cw * scale)
    th = Math.round(m.ch * scale)
  }

  const left = Math.round((CANVAS - tw) / 2)
  const top = CANVAS - BOTTOM_PAD - th

  const cropped = await sharp(backup)
    .ensureAlpha()
    .extract({ left: m.minX, top: m.minY, width: m.cw, height: m.ch })
    .resize(tw, th, { fit: 'fill', kernel: sharp.kernel.lanczos3 })
    .webp({ quality: 94, alphaQuality: 100 })
    .toBuffer()

  const tmp = path.join(DIR, `.__${file}`)
  await sharp({
    create: { width: CANVAS, height: CANVAS, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: cropped, left, top }])
    .webp({ quality: 94, alphaQuality: 100 })
    .toFile(tmp)

  try {
    fs.unlinkSync(srcPath)
  } catch {
    /* locked */
  }
  try {
    fs.renameSync(tmp, srcPath)
  } catch {
    fs.copyFileSync(tmp, srcPath)
    fs.unlinkSync(tmp)
  }

  const out = measure(await loadRaw(srcPath))
  after.push({
    file,
    frontW: out.frontW,
    bodyH: out.bodyH,
    content: `${out.cw}x${out.ch}`,
    bottomPad: CANVAS - 1 - out.maxY,
    leftPad: out.minX,
  })
}

console.log('=== BEFORE ===')
before.forEach((b) => console.log(JSON.stringify(b)))
console.log('=== AFTER ===')
after.forEach((a) => console.log(JSON.stringify(a)))
const fronts = after.map((a) => a.frontW)
const bodies = after.map((a) => a.bodyH)
console.log('front range', Math.min(...fronts), '-', Math.max(...fronts))
console.log('bodyH range', Math.min(...bodies), '-', Math.max(...bodies))
