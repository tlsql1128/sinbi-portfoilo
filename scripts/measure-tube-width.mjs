import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'

const dir = path.resolve('src/assets/images')
const W = 1920
const H = 970

function load(name) {
  return PNG.sync.read(fs.readFileSync(path.join(dir, name)))
}

function isCurve(png, x, y) {
  const lx = (x / W) * png.width
  const ly = (y / H) * png.height
  const xi = Math.max(0, Math.min(png.width - 1, Math.round(lx)))
  const yi = Math.max(0, Math.min(png.height - 1, Math.round(ly)))
  const i = (png.width * yi + xi) << 2
  const a = png.data[i + 3]
  const r = png.data[i]
  const g = png.data[i + 1]
  const b = png.data[i + 2]
  return a >= 28 && !(r < 22 && g < 22 && b < 22)
}

function samplePathPoints(d, step = 10) {
  const cmds = d.match(/[MLHVCSQTAZmlhvcsqtaz][^MLHVCSQTAZmlhvcsqtaz]*/g) || []
  const pts = []
  let x = 0
  let y = 0
  const push = (nx, ny) => {
    x = nx
    y = ny
    pts.push({ x, y })
  }
  for (const raw of cmds) {
    const type = raw[0]
    const nums = (raw.slice(1).match(/-?\d*\.?\d+/g) || []).map(Number)
    if (type === 'M' || type === 'L') {
      for (let i = 0; i < nums.length; i += 2) push(nums[i], nums[i + 1])
    } else if (type === 'H') {
      for (const n of nums) push(n, y)
    } else if (type === 'V') {
      for (const n of nums) push(x, n)
    } else if (type === 'C') {
      for (let i = 0; i < nums.length; i += 6) {
        const x0 = x
        const y0 = y
        const [x1, y1, x2, y2, x3, y3] = nums.slice(i, i + 6)
        for (let t = 1; t <= 20; t += 1) {
          const u = t / 20
          const mt = 1 - u
          push(
            mt * mt * mt * x0 + 3 * mt * mt * u * x1 + 3 * mt * u * u * x2 + u * u * u * x3,
            mt * mt * mt * y0 + 3 * mt * mt * u * y1 + 3 * mt * u * u * y2 + u * u * u * y3,
          )
        }
      }
    }
  }
  const dense = []
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i]
    const b = pts[i + 1]
    const dist = Math.hypot(b.x - a.x, b.y - a.y)
    const n = Math.max(1, Math.ceil(dist / step))
    for (let k = 0; k < n; k += 1) {
      const t = k / n
      dense.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
    }
  }
  return dense
}

/** First transparent gap ends the tube; ignore farther folds. */
function tubeHalf(png, cx, cy, nx, ny) {
  let inside = isCurve(png, cx, cy)
  let half = 0
  for (let r = 1; r < 280; r += 1) {
    const hit = isCurve(png, cx + nx * r, cy + ny * r)
    if (!inside) {
      if (hit) {
        inside = true
        half = r
      }
      continue
    }
    if (hit) half = r
    else break // first gap — stop (don't jump to next fold)
  }
  return half
}

function measure(png, points) {
  const widths = []
  const gapsToNext = []
  for (let i = 2; i < points.length - 2; i += 5) {
    const a = points[i - 2]
    const b = points[i + 2]
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const h1 = tubeHalf(png, points[i].x, points[i].y, nx, ny)
    const h2 = tubeHalf(png, points[i].x, points[i].y, -nx, -ny)
    const w = h1 + h2
    if (w > 20 && w < 400) widths.push(w)

    // gap: after leaving tube on +n, how far until next curve pixel
    let left = false
    let gap = 0
    for (let r = h1 + 1; r < h1 + 200; r += 1) {
      const hit = isCurve(png, points[i].x + nx * r, points[i].y + ny * r)
      if (!left && !hit) {
        left = true
        continue
      }
      if (left && hit) {
        gap = r - h1
        break
      }
    }
    if (gap > 0) gapsToNext.push(gap)
  }
  widths.sort((a, b) => a - b)
  gapsToNext.sort((a, b) => a - b)
  const p = (arr, q) => arr[Math.floor(arr.length * q)] || 0
  return {
    width: { p40: p(widths, 0.4), p50: p(widths, 0.5), p60: p(widths, 0.6), p80: p(widths, 0.8) },
    gapToFold: { p10: p(gapsToNext, 0.1), p30: p(gapsToNext, 0.3), p50: p(gapsToNext, 0.5) },
    // safe stroke ≈ width, must be < width + 2*minGap to avoid revealing next fold early
    safeStrokeMax: p(widths, 0.55) + Math.max(0, p(gapsToNext, 0.15) * 0.5),
  }
}

const svg = fs.readFileSync(path.join(dir, 'kv-paths.svg'), 'utf8')
const pathDs = [...svg.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1])
const files = ['4.png', '1.png', '2.png', '3.png']

for (let i = 0; i < 4; i += 1) {
  const png = load(files[i])
  const pts = samplePathPoints(pathDs[i])
  console.log(files[i], measure(png, pts))
}
