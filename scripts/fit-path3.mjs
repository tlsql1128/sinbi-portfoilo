import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'

const png = PNG.sync.read(fs.readFileSync(path.resolve('src/assets/images/kv-ribbon-3.png')))
const sx = 1920 / png.width
const sy = 970 / png.height

// Sample medial points along the ribbon for path fitting
const points = []

// Horizontal arm: right → left (y median per x column)
for (let x = png.width - 2; x >= 1450; x -= 6) {
  let sum = 0
  let n = 0
  let minY = png.height
  let maxY = 0
  for (let y = 0; y < png.height; y += 1) {
    const i = (png.width * y + x) << 2
    if (png.data[i + 3] < 40) continue
    if (png.data[i] < 25 && png.data[i + 1] < 25 && png.data[i + 2] < 25) continue
    sum += y
    n += 1
    if (y < minY) minY = y
    if (y > maxY) maxY = y
  }
  if (n < 8) continue
  const thickness = maxY - minY
  // Prefer lower half when thickness is large (corner/vertical overlap)
  const y = thickness > 180 ? maxY - thickness * 0.28 : sum / n
  points.push({
    x: x * sx,
    y: y * sy,
    t: thickness * sy,
    kind: 'h',
  })
}

// Vertical arm: bottom of corner → top (x median per row), only upper region
for (let y = 420; y >= 0; y -= 6) {
  let sum = 0
  let n = 0
  let minX = png.width
  let maxX = 0
  for (let x = 1400; x < png.width; x += 1) {
    const i = (png.width * y + x) << 2
    if (png.data[i + 3] < 40) continue
    if (png.data[i] < 25 && png.data[i + 1] < 25 && png.data[i + 2] < 25) continue
    sum += x
    n += 1
    if (x < minX) minX = x
    if (x > maxX) maxX = x
  }
  if (n < 8) continue
  const thickness = maxX - minX
  // Prefer leftish center of vertical stem
  const x = thickness > 200 ? minX + thickness * 0.35 : sum / n
  points.push({
    x: x * sx,
    y: y * sy,
    t: thickness * sx,
    kind: 'v',
  })
}

const slim = points.filter((_, i) => i % 3 === 0)
console.log('samples', slim.map((p) => `${p.kind}(${p.x.toFixed(0)},${p.y.toFixed(0)}) t=${p.t.toFixed(0)}`).join(' '))

// Estimate typical thickness
const ts = points.map((p) => p.t).sort((a, b) => a - b)
console.log('thickness p50', ts[(ts.length / 2) | 0], 'p80', ts[(ts.length * 0.8) | 0])
