/**
 * Split kv-2.png into per-path transparent layers using kv-paths.svg centerlines.
 * Does NOT overwrite kv-2.png. Output: kv-2-layer-{0,1,2}.png
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PNG } from 'pngjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const imagesDir = path.resolve(__dirname, '../src/assets/images')
const srcPng = path.join(imagesDir, 'kv-2.png')
const srcSvg = path.join(imagesDir, 'kv-paths.svg')

/** Max distance (px) from centerline to claim a pixel — keep shadows, avoid neighbor ribbons. */
const MAX_DIST = [95, 175, 130]
/** Soft falloff past hard radius for edge AA (extra px). */
const FEATHER = [14, 18, 16]

function parsePaths(svgText) {
  return [...svgText.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1])
}

function tokenize(d) {
  return d.match(/[MmHhVvLlCc]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || []
}

function samplePath(d, step = 3) {
  const tokens = tokenize(d)
  let i = 0
  let x = 0
  let y = 0
  const points = []

  const read = () => Number(tokens[i++])
  const pushSeg = (x0, y0, x1, y1) => {
    const dist = Math.hypot(x1 - x0, y1 - y0)
    const n = Math.max(1, Math.ceil(dist / step))
    for (let k = 0; k <= n; k += 1) {
      const t = k / n
      points.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t])
    }
  }
  const pushCubic = (x0, y0, x1, y1, x2, y2, x3, y3) => {
    const approx = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2)
    const n = Math.max(8, Math.ceil(approx / step))
    for (let k = 0; k <= n; k += 1) {
      const t = k / n
      const u = 1 - t
      const px = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3
      const py = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3
      points.push([px, py])
    }
  }

  while (i < tokens.length) {
    const cmd = tokens[i++]
    if (cmd === 'M') {
      x = read()
      y = read()
      points.push([x, y])
      while (i < tokens.length && !/[A-Za-z]/.test(tokens[i])) {
        const nx = read()
        const ny = read()
        pushSeg(x, y, nx, ny)
        x = nx
        y = ny
      }
    } else if (cmd === 'L') {
      const nx = read()
      const ny = read()
      pushSeg(x, y, nx, ny)
      x = nx
      y = ny
    } else if (cmd === 'H') {
      const nx = read()
      pushSeg(x, y, nx, y)
      x = nx
    } else if (cmd === 'V') {
      const ny = read()
      pushSeg(x, y, x, ny)
      y = ny
    } else if (cmd === 'C') {
      const x1 = read()
      const y1 = read()
      const x2 = read()
      const y2 = read()
      const x3 = read()
      const y3 = read()
      pushCubic(x, y, x1, y1, x2, y2, x3, y3)
      x = x3
      y = y3
    } else if (!Number.isNaN(Number(cmd))) {
      i -= 1
    }
  }
  return points
}

function nearestDist(px, py, samples) {
  let best = Infinity
  for (let i = 0; i < samples.length; i += 1) {
    const dx = px - samples[i][0]
    const dy = py - samples[i][1]
    const d = dx * dx + dy * dy
    if (d < best) best = d
  }
  return Math.sqrt(best)
}

const svgText = fs.readFileSync(srcSvg, 'utf8')
const pathDs = parsePaths(svgText)
if (pathDs.length === 0) throw new Error('No paths in kv-paths.svg')

const samples = pathDs.map((d) => samplePath(d, 2.5))
const input = PNG.sync.read(fs.readFileSync(srcPng))
const { width, height, data } = input

const layers = pathDs.map(() => {
  const png = new PNG({ width, height, colorType: 6 })
  png.data.fill(0)
  return png
})

let assigned = 0
for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    const idx = (width * y + x) << 2
    const a = data[idx + 3]
    if (a < 8) continue

    let best = -1
    let bestDist = Infinity
    for (let p = 0; p < samples.length; p += 1) {
      const dist = nearestDist(x, y, samples[p])
      const limit = MAX_DIST[p] + FEATHER[p]
      if (dist <= limit && dist < bestDist) {
        bestDist = dist
        best = p
      }
    }
    if (best < 0) continue

    const hard = MAX_DIST[best]
    const feather = FEATHER[best]
    let alphaScale = 1
    if (bestDist > hard) {
      alphaScale = 1 - (bestDist - hard) / feather
      if (alphaScale <= 0) continue
    }

    const out = layers[best].data
    out[idx] = data[idx]
    out[idx + 1] = data[idx + 1]
    out[idx + 2] = data[idx + 2]
    out[idx + 3] = Math.round(a * alphaScale)
    assigned += 1
  }
}

pathDs.forEach((_, index) => {
  const outPath = path.join(imagesDir, `kv-2-layer-${index}.png`)
  fs.writeFileSync(outPath, PNG.sync.write(layers[index]))
  console.log(`wrote ${outPath}`)
})
console.log(`assigned pixels: ${assigned}`)
