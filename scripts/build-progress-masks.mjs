/**
 * Build geodesic progress masks along each ribbon.
 *
 * Nearest-point-on-path FAILS on the pink ㄹ: folds sit closer than the tube
 * width, so pixels on a later arm get early progress (and vice versa).
 *
 * Instead: BFS through connected ribbon pixels from the path-start tip so
 * progress follows the ribbon’s own topology and never jumps a fold gap.
 */
import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'
import sharp from 'sharp'

const dir = path.resolve('src/assets/images')
const OUT_W = 1920
const OUT_H = 970

function loadPng(name) {
  return PNG.sync.read(fs.readFileSync(path.join(dir, name)))
}

function isCurve(data, i) {
  const a = data[i + 3]
  const r = data[i]
  const g = data[i + 1]
  const b = data[i + 2]
  return a >= 16 && !(r < 22 && g < 22 && b < 22)
}

function samplePath(d, step = 4) {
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
    const seg = Math.hypot(b.x - a.x, b.y - a.y)
    const n = Math.max(1, Math.ceil(seg / step))
    for (let k = 0; k < n; k += 1) {
      const t = k / n
      dense.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
    }
  }
  if (pts.length) dense.push(pts[pts.length - 1])
  return dense
}

function upsampleRibbon(src) {
  const out = new PNG({ width: OUT_W, height: OUT_H })
  for (let y = 0; y < OUT_H; y += 1) {
    for (let x = 0; x < OUT_W; x += 1) {
      const sx = Math.min(src.width - 1, Math.round((x / OUT_W) * src.width))
      const sy = Math.min(src.height - 1, Math.round((y / OUT_H) * src.height))
      const si = (src.width * sy + sx) << 2
      const oi = (OUT_W * y + x) << 2
      out.data[oi] = src.data[si]
      out.data[oi + 1] = src.data[si + 1]
      out.data[oi + 2] = src.data[si + 2]
      out.data[oi + 3] = src.data[si + 3]
    }
  }
  return out
}

function geodesicProgress(ribbon, pathPts) {
  const N = OUT_W * OUT_H
  const on = new Uint8Array(N)
  for (let i = 0; i < N; i += 1) {
    if (isCurve(ribbon.data, i << 2)) on[i] = 1
  }

  const start = pathPts[0]
  const seedR = 28
  const dist = new Float32Array(N)
  dist.fill(Infinity)
  const queue = new Int32Array(N)
  let qh = 0
  let qt = 0

  for (let y = Math.max(0, Math.floor(start.y) - seedR); y <= Math.min(OUT_H - 1, Math.ceil(start.y) + seedR); y += 1) {
    for (let x = Math.max(0, Math.floor(start.x) - seedR); x <= Math.min(OUT_W - 1, Math.ceil(start.x) + seedR); x += 1) {
      const idx = y * OUT_W + x
      if (!on[idx]) continue
      if ((x - start.x) ** 2 + (y - start.y) ** 2 > seedR * seedR) continue
      dist[idx] = 0
      queue[qt++] = idx
    }
  }

  if (qt === 0) {
    // Fallback: nearest on-ribbon pixel to path start
    let best = -1
    let bestD = Infinity
    for (let i = 0; i < N; i += 1) {
      if (!on[i]) continue
      const x = i % OUT_W
      const y = (i / OUT_W) | 0
      const d = (x - start.x) ** 2 + (y - start.y) ** 2
      if (d < bestD) {
        bestD = d
        best = i
      }
    }
    if (best >= 0) {
      dist[best] = 0
      queue[qt++] = best
    }
  }

  // 4-connected BFS — first visit is shortest path; never jumps fold gaps.
  const n4 = [-1, 1, -OUT_W, OUT_W]
  while (qh < qt) {
    const cur = queue[qh++]
    const base = dist[cur]
    const cx = cur % OUT_W
    for (const delta of n4) {
      const nxt = cur + delta
      if (nxt < 0 || nxt >= N) continue
      const nx = nxt % OUT_W
      if (Math.abs(nx - cx) > 1) continue // row wrap guard
      if (!on[nxt] || dist[nxt] !== Infinity) continue
      dist[nxt] = base + 1
      queue[qt++] = nxt
    }
  }

  let maxD = 0
  for (let i = 0; i < N; i += 1) {
    if (dist[i] !== Infinity && dist[i] > maxD) maxD = dist[i]
  }
  if (maxD <= 0) maxD = 1

  const progress = new PNG({ width: OUT_W, height: OUT_H })
  let lit = 0
  let missed = 0
  for (let i = 0; i < N; i += 1) {
    if (!on[i]) continue
    if (dist[i] === Infinity) {
      missed += 1
      continue
    }
    const v = Math.max(1, Math.min(255, Math.round((dist[i] / maxD) * 255)))
    const pi = i << 2
    progress.data[pi] = v
    progress.data[pi + 1] = v
    progress.data[pi + 2] = v
    progress.data[pi + 3] = 255
    lit += 1
  }

  // Unreachable ribbon islands (ghosts): leave transparent in progress map
  return { progress, lit, missed, maxD }
}

const svg = fs.readFileSync(path.join(dir, 'kv-paths.svg'), 'utf8')
const pathDs = [...svg.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1])
const sources = ['4.png', '1.png', '2.png', '3.png']
const outNames = ['kv-progress-4', 'kv-progress-1', 'kv-progress-2', 'kv-progress-3']

for (let L = 0; L < 4; L += 1) {
  const pathPts = samplePath(pathDs[L])
  const ribbon = upsampleRibbon(loadPng(sources[L]))
  const { progress, lit, missed, maxD } = geodesicProgress(ribbon, pathPts)
  const pngPath = path.join(dir, `${outNames[L]}.png`)
  const webpPath = path.join(dir, `${outNames[L]}.webp`)
  fs.writeFileSync(pngPath, PNG.sync.write(progress))
  await sharp(pngPath).webp({ lossless: true, effort: 4 }).toFile(webpPath)
  fs.unlinkSync(pngPath)
  console.log(outNames[L], { lit, missed, maxD: Math.round(maxD), start: pathPts[0], size: fs.statSync(webpPath).size })
}
