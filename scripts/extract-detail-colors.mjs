import sharp from 'sharp'
import path from 'node:path'
import fs from 'node:fs'

const dir = 'src/assets/images/projects'
const files = fs.readdirSync(dir).filter((f) => f.startsWith('all-') && f.endsWith('.webp'))

function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  )
}

function dist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
}

for (const file of files) {
  const { data, info } = await sharp(path.join(dir, file))
    .resize({ width: 160, height: 3200, fit: 'fill' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const buckets = new Map()
  const step = 6
  for (let i = 0; i < data.length; i += info.channels * step) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const qr = Math.round(r / 12) * 12
    const qg = Math.round(g / 12) * 12
    const qb = Math.round(b / 12) * 12
    const key = `${qr},${qg},${qb}`
    buckets.set(key, (buckets.get(key) || 0) + 1)
  }

  const colors = [...buckets.entries()]
    .map(([k, count]) => {
      const [r, g, b] = k.split(',').map(Number)
      return { rgb: [r, g, b], count, lum: 0.2126 * r + 0.7152 * g + 0.0722 * b }
    })
    .sort((a, b) => b.count - a.count)

  const picked = []
  for (const c of colors) {
    if (picked.some((p) => dist(p.rgb, c.rgb) < 32)) continue
    picked.push(c)
    if (picked.length >= 8) break
  }

  console.log(`\n${file}`)
  for (const p of picked) {
    console.log(`  ${rgbToHex(...p.rgb)}  lum=${p.lum.toFixed(0)}  n=${p.count}`)
  }
}
