/**
 * Build exclusive ribbon WebPs from 1.png–4.png.
 * - Keeps only the largest blob per layer (drops tiny ghosts)
 * - Assigns contested pixels to the nearest kv-paths centerline
 * Does NOT overwrite 1.png–4.png or kv-2.png.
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

function isCurvePixel(data, i) {
  const a = data[i + 3]
  const r = data[i]
  const g = data[i + 1]
  const b = data[i + 2]
  return a >= 18 && !(r < 22 && g < 22 && b < 22)
}

function samplePathPoints(d, step = 6) {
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
        for (let t = 1; t <= 16; t += 1) {
          const u = t / 16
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
  if (pts.length) dense.push(pts[pts.length - 1])
  return dense
}

function nearestPathIndex(x, y, pathPoints) {
  let best = 0
  let bestD = Infinity
  for (let p = 0; p < pathPoints.length; p += 1) {
    const pts = pathPoints[p]
    // stride for speed
    for (let i = 0; i < pts.length; i += 3) {
      const d = (pts[i].x - x) ** 2 + (pts[i].y - y) ** 2
      if (d < bestD) {
        bestD = d
        best = p
      }
    }
  }
  return best
}

function keepLargestBlob(png) {
  const { width: W, height: H, data } = png
  const labels = new Int32Array(W * H)
  const blobs = []
  let next = 1
  const n8 = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ]
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const idx = y * W + x
      if (labels[idx] || !isCurvePixel(data, idx << 2)) continue
      const id = next++
      let count = 0
      const stack = [idx]
      labels[idx] = id
      while (stack.length) {
        const cur = stack.pop()
        count += 1
        const cx = cur % W
        const cy = (cur / W) | 0
        for (const [dx, dy] of n8) {
          const nx = cx + dx
          const ny = cy + dy
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue
          const nidx = ny * W + nx
          if (labels[nidx] || !isCurvePixel(data, nidx << 2)) continue
          labels[nidx] = id
          stack.push(nidx)
        }
      }
      blobs.push({ id, count })
    }
  }
  blobs.sort((a, b) => b.count - a.count)
  const keep = blobs[0]?.id
  let cleared = 0
  for (let i = 0; i < W * H; i += 1) {
    if (!labels[i]) continue
    if (labels[i] === keep) continue
    const pi = i << 2
    data[pi] = 0
    data[pi + 1] = 0
    data[pi + 2] = 0
    data[pi + 3] = 0
    cleared += 1
  }
  return cleared
}

const svg = fs.readFileSync(path.join(dir, 'kv-paths.svg'), 'utf8')
const pathDs = [...svg.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1])
const pathPoints = pathDs.map((d) => samplePathPoints(d))

// Map: path index → source file
const sources = ['4.png', '1.png', '2.png', '3.png']
const srcPngs = sources.map(loadPng)

// Upscale each source into 1920×970 RGBA buffers
const buffers = srcPngs.map((src) => {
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
  keepLargestBlob(out)
  return out
})

// Exclusive ownership: if multiple layers claim a pixel, keep the one whose path is nearest
let contested = 0
let cleared = 0
for (let y = 0; y < OUT_H; y += 1) {
  for (let x = 0; x < OUT_W; x += 1) {
    const owners = []
    for (let L = 0; L < 4; L += 1) {
      const i = (OUT_W * y + x) << 2
      if (isCurvePixel(buffers[L].data, i)) owners.push(L)
    }
    if (owners.length <= 1) continue
    contested += 1
    const winner = nearestPathIndex(x, y, pathPoints)
    for (const L of owners) {
      if (L === winner) continue
      const i = (OUT_W * y + x) << 2
      buffers[L].data[i] = 0
      buffers[L].data[i + 1] = 0
      buffers[L].data[i + 2] = 0
      buffers[L].data[i + 3] = 0
      cleared += 1
    }
  }
}

console.log({ contested, clearedExclusive: cleared })

const outNames = ['kv-ribbon-4', 'kv-ribbon-1', 'kv-ribbon-2', 'kv-ribbon-3']
for (let L = 0; L < 4; L += 1) {
  const pngPath = path.join(dir, `${outNames[L]}.png`)
  const webpPath = path.join(dir, `${outNames[L]}.webp`)
  fs.writeFileSync(pngPath, PNG.sync.write(buffers[L]))
  await sharp(pngPath).webp({ quality: 94, alphaQuality: 100, effort: 4 }).toFile(webpPath)
  fs.unlinkSync(pngPath)
  console.log('wrote', outNames[L] + '.webp', fs.statSync(webpPath).size)
}
