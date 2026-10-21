import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'

const dir = path.resolve('src/assets/images')

function load(name) {
  return PNG.sync.read(fs.readFileSync(path.join(dir, name)))
}

function sample(png, x, y) {
  const xi = Math.max(0, Math.min(png.width - 1, Math.round(x)))
  const yi = Math.max(0, Math.min(png.height - 1, Math.round(y)))
  const i = (png.width * yi + xi) << 2
  return [png.data[i], png.data[i + 1], png.data[i + 2], png.data[i + 3]]
}

const kv2 = load('kv-2.png')
const layers = ['1.png', '2.png', '3.png', '4.png'].map(load)

// Composite stretched layers into 1920x970 and compare to kv-2
const W = 1920
const H = 970
let match = 0
let mismatch = 0
let kvOnly = 0
let layerOnly = 0
let checked = 0

for (let y = 0; y < H; y += 4) {
  for (let x = 0; x < W; x += 4) {
    checked += 1
    const [kr, kg, kb, ka] = sample(kv2, x, y)
    const kvCurve = ka >= 30 && !(kr < 25 && kg < 25 && kb < 25)

    let lr = 0
    let lg = 0
    let lb = 0
    let la = 0
    for (const layer of layers) {
      const lx = (x / W) * layer.width
      const ly = (y / H) * layer.height
      const [r, g, b, a] = sample(layer, lx, ly)
      if (a < 20 || (r < 25 && g < 25 && b < 25)) continue
      // over
      const na = a / 255
      const oa = la / 255
      const outA = na + oa * (1 - na)
      if (outA <= 0) continue
      lr = (r * na + lr * oa * (1 - na)) / outA
      lg = (g * na + lg * oa * (1 - na)) / outA
      lb = (b * na + lb * oa * (1 - na)) / outA
      la = outA * 255
    }
    const layerCurve = la >= 30

    if (kvCurve && layerCurve) match += 1
    else if (kvCurve && !layerCurve) kvOnly += 1
    else if (!kvCurve && layerCurve) layerOnly += 1
    else mismatch += 1 // both empty — ok
  }
}

console.log({
  checked,
  bothCurve: match,
  kvOnlyMissingInLayers: kvOnly,
  layerOnlyExtra: layerOnly,
  bothEmpty: mismatch,
  coverage: (match / (match + kvOnly)).toFixed(3),
})

// Also try identity placement (1672 box top-left in 1920)
let match2 = 0
let kvOnly2 = 0
for (let y = 0; y < H; y += 4) {
  for (let x = 0; x < W; x += 4) {
    const [kr, kg, kb, ka] = sample(kv2, x, y)
    const kvCurve = ka >= 30 && !(kr < 25 && kg < 25 && kb < 25)
    let layerCurve = false
    if (x < 1672 && y < 941) {
      for (const layer of layers) {
        const [r, g, b, a] = sample(layer, x, y)
        if (a >= 20 && !(r < 25 && g < 25 && b < 25)) {
          layerCurve = true
          break
        }
      }
    }
    if (kvCurve && layerCurve) match2 += 1
    else if (kvCurve) kvOnly2 += 1
  }
}
console.log('identityTL', {
  bothCurve: match2,
  kvOnly: kvOnly2,
  coverage: (match2 / (match2 + kvOnly2)).toFixed(3),
})

// Extract approximate centerline for 3.png in its native coords then scale to 1920
const p3 = load('3.png')
const cols = []
for (let x = 0; x < p3.width; x += 4) {
  let sumY = 0
  let n = 0
  for (let y = 0; y < p3.height; y += 2) {
    const i = (p3.width * y + x) << 2
    const a = p3.data[i + 3]
    const r = p3.data[i]
    const g = p3.data[i + 1]
    const b = p3.data[i + 2]
    if (a < 30 || (r < 25 && g < 25 && b < 25)) continue
    // ignore left ghosts
    if (x < 1300) continue
    sumY += y
    n += 1
  }
  if (n > 3) cols.push({ x, y: sumY / n, n })
}
console.log(
  '3.png centerline samples',
  cols.filter((_, i) => i % 8 === 0).map((c) => ({
    x1672: c.x,
    y1672: Math.round(c.y),
    x1920: Math.round((c.x / 1672) * 1920),
    y970: Math.round((c.y / 941) * 970),
    n: c.n,
  })),
)

// Row-wise for vertical part
const rows = []
for (let y = 0; y < p3.height; y += 4) {
  let sumX = 0
  let n = 0
  for (let x = 1400; x < p3.width; x += 2) {
    const i = (p3.width * y + x) << 2
    const a = p3.data[i + 3]
    const r = p3.data[i]
    const g = p3.data[i + 1]
    const b = p3.data[i + 2]
    if (a < 30 || (r < 25 && g < 25 && b < 25)) continue
    sumX += x
    n += 1
  }
  if (n > 3) rows.push({ y, x: sumX / n, n })
}
console.log(
  '3.png vertical samples',
  rows.filter((_, i) => i % 6 === 0).map((c) => ({
    y1672: c.y,
    x1672: Math.round(c.x),
    x1920: Math.round((c.x / 1672) * 1920),
    y970: Math.round((c.y / 941) * 970),
  })),
)
