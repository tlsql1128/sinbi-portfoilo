/**
 * Measure ribbon thickness vs path stroke needs, and cross-contamination between layers.
 */
import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'

const dir = path.resolve('src/assets/images')
const W = 1920
const H = 970

function load(name) {
  return PNG.sync.read(fs.readFileSync(path.join(dir, name)))
}

function sample(png, x, y) {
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

/** Approximate path sampling by walking SVG path with a tiny canvas-less parser for M/C/V/H */
function samplePathPoints(d, step = 8) {
  // Use rough numeric extraction: pull all coordinate pairs in order for polyline approx
  // Better: evaluate with path commands manually for our known paths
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
        const segs = 24
        for (let t = 1; t <= segs; t += 1) {
          const u = t / segs
          const mt = 1 - u
          const bx =
            mt * mt * mt * x0 + 3 * mt * mt * u * x1 + 3 * mt * u * u * x2 + u * u * u * x3
          const by =
            mt * mt * mt * y0 + 3 * mt * mt * u * y1 + 3 * mt * u * u * y2 + u * u * u * y3
          push(bx, by)
        }
      }
    }
  }
  // densify to ~step px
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
  dense.push(pts[pts.length - 1])
  return dense
}

function measureThickness(png, points) {
  const widths = []
  for (let i = 1; i < points.length - 1; i += 4) {
    const a = points[i - 1]
    const b = points[i + 1]
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    let maxR = 0
    for (let r = 0; r < 220; r += 2) {
      const hit =
        sample(png, points[i].x + nx * r, points[i].y + ny * r) ||
        sample(png, points[i].x - nx * r, points[i].y - ny * r)
      if (hit) maxR = r
      else if (r > maxR + 8) break
    }
    if (maxR > 4) widths.push(maxR * 2)
  }
  widths.sort((a, b) => a - b)
  const p = (q) => widths[Math.floor(widths.length * q)] || 0
  return { n: widths.length, p30: p(0.3), p50: p(0.5), p70: p(0.7), p90: p(0.9) }
}

const layers = [
  { idx: 0, file: '4.png', pathIdx: 0 },
  { idx: 1, file: '1.png', pathIdx: 1 },
  { idx: 2, file: '2.png', pathIdx: 2 },
  { idx: 3, file: '3.png', pathIdx: 3 },
]

const svg = fs.readFileSync(path.join(dir, 'kv-paths.svg'), 'utf8')
const pathDs = [...svg.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1])

for (const layer of layers) {
  const png = load(layer.file)
  const pts = samplePathPoints(pathDs[layer.pathIdx])
  const th = measureThickness(png, pts)
  console.log(`layer ${layer.file} path${layer.pathIdx}`, th, 'suggestStroke~', Math.round(th.p70 + 16))
}

// Cross contamination: pixels opaque in A that are near opaque in B
function overlapCount(a, b) {
  let both = 0
  let aOnly = 0
  for (let y = 0; y < H; y += 3) {
    for (let x = 0; x < W; x += 3) {
      const ha = sample(a, x, y)
      const hb = sample(b, x, y)
      if (ha && hb) both += 1
      else if (ha) aOnly += 1
    }
  }
  return { both, aOnly }
}

const pngs = layers.map((l) => load(l.file))
for (let i = 0; i < 4; i += 1) {
  for (let j = i + 1; j < 4; j += 1) {
    console.log(`overlap ${layers[i].file}∩${layers[j].file}`, overlapCount(pngs[i], pngs[j]))
  }
}
