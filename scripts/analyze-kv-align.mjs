import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'

const dir = path.resolve('src/assets/images')

function loadPng(name) {
  return PNG.sync.read(fs.readFileSync(path.join(dir, name)))
}

function curveStats(png, sample = 1) {
  let n = 0
  let sx = 0
  let sy = 0
  let minX = png.width
  let minY = png.height
  let maxX = 0
  let maxY = 0
  const bucketsX = new Array(Math.ceil(png.width / 40)).fill(0)
  const bucketsY = new Array(Math.ceil(png.height / 40)).fill(0)
  for (let y = 0; y < png.height; y += sample) {
    for (let x = 0; x < png.width; x += sample) {
      const i = (png.width * y + x) << 2
      const a = png.data[i + 3]
      const r = png.data[i]
      const g = png.data[i + 1]
      const b = png.data[i + 2]
      if (a < 20) continue
      if (r < 25 && g < 25 && b < 25) continue
      n += 1
      sx += x
      sy += y
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
      bucketsX[Math.floor(x / 40)] += 1
      bucketsY[Math.floor(y / 40)] += 1
    }
  }
  return {
    n,
    cx: n ? sx / n : 0,
    cy: n ? sy / n : 0,
    minX,
    minY,
    maxX,
    maxY,
    denseX: bucketsX.map((c, i) => (c > 50 ? i * 40 : null)).filter((v) => v != null),
    denseY: bucketsY.map((c, i) => (c > 50 ? i * 40 : null)).filter((v) => v != null),
  }
}

// Compare each layer to kv-2 at both native and scaled placements
const kv2 = loadPng('kv-2.png')
console.log('kv-2', kv2.width, kv2.height)

for (const name of ['1.png', '2.png', '3.png', '4.png']) {
  const png = loadPng(name)
  const st = curveStats(png, 2)
  console.log('\n' + name, st)

  // Try mapping 1672x941 -> 1920x970 with uniform-ish scales
  const sx = 1920 / 1672
  const sy = 970 / 941
  console.log('  scale map bbox ->', {
    minX: Math.round(st.minX * sx),
    minY: Math.round(st.minY * sy),
    maxX: Math.round(st.maxX * sx),
    maxY: Math.round(st.maxY * sy),
    cx: Math.round(st.cx * sx),
    cy: Math.round(st.cy * sy),
  })

  // Also try identity (if content is left-top aligned crop)
  console.log('  identity bbox stays', {
    minX: st.minX,
    minY: st.minY,
    maxX: st.maxX,
    maxY: st.maxY,
  })
}

// Sample path endpoints in 1920 space
const svg = fs.readFileSync(path.join(dir, 'kv-paths.svg'), 'utf8')
const paths = [...svg.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1])
for (const [i, d] of paths.entries()) {
  const nums = d.match(/-?\d+\.?\d*/g)?.map(Number) || []
  console.log(`\npath${i} first2=${nums.slice(0, 4)} last2=${nums.slice(-4)}`)
}

// Find where 2 vs 3 differ — ghost detection in left half
function leftGhost(name) {
  const png = loadPng(name)
  let left = 0
  let right = 0
  for (let y = 0; y < png.height; y += 2) {
    for (let x = 0; x < png.width; x += 2) {
      const i = (png.width * y + x) << 2
      const a = png.data[i + 3]
      const r = png.data[i]
      const g = png.data[i + 1]
      const b = png.data[i + 2]
      if (a < 20 || (r < 25 && g < 25 && b < 25)) continue
      if (x < png.width * 0.55) left += 1
      else right += 1
    }
  }
  return { left, right }
}
console.log('\nghost split left/right:', {
  '2.png': leftGhost('2.png'),
  '3.png': leftGhost('3.png'),
  '4.png': leftGhost('4.png'),
  '1.png': leftGhost('1.png'),
})

// Dense region for 3.png only — find main blob vs ghosts
function findBlobs(name) {
  const png = loadPng(name)
  const visited = new Uint8Array(png.width * png.height)
  const blobs = []
  const isCurve = (x, y) => {
    const i = (png.width * y + x) << 2
    const a = png.data[i + 3]
    const r = png.data[i]
    const g = png.data[i + 1]
    const b = png.data[i + 2]
    return a >= 30 && !(r < 25 && g < 25 && b < 25)
  }
  for (let y = 0; y < png.height; y += 3) {
    for (let x = 0; x < png.width; x += 3) {
      const idx = y * png.width + x
      if (visited[idx] || !isCurve(x, y)) continue
      let count = 0
      let minX = x
      let minY = y
      let maxX = x
      let maxY = y
      const stack = [[x, y]]
      visited[idx] = 1
      while (stack.length) {
        const [cx, cy] = stack.pop()
        count += 1
        if (cx < minX) minX = cx
        if (cy < minY) minY = cy
        if (cx > maxX) maxX = cx
        if (cy > maxY) maxY = cy
        for (const [dx, dy] of [
          [3, 0],
          [-3, 0],
          [0, 3],
          [0, -3],
          [3, 3],
          [-3, 3],
          [3, -3],
          [-3, -3],
        ]) {
          const nx = cx + dx
          const ny = cy + dy
          if (nx < 0 || ny < 0 || nx >= png.width || ny >= png.height) continue
          const nidx = ny * png.width + nx
          if (visited[nidx]) continue
          if (!isCurve(nx, ny)) continue
          visited[nidx] = 1
          stack.push([nx, ny])
        }
      }
      if (count > 40) blobs.push({ count, minX, minY, maxX, maxY })
    }
  }
  blobs.sort((a, b) => b.count - a.count)
  return blobs.slice(0, 5)
}

for (const name of ['2.png', '3.png', '4.png']) {
  console.log('\nblobs', name, findBlobs(name))
}
