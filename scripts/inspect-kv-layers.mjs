import fs from 'node:fs'
import path from 'node:path'
import { PNG } from 'pngjs'

const dir = path.resolve('src/assets/images')
const files = ['1.png', '2.png', '3.png', '4.png', 'kv-2.png']

for (const f of files) {
  const p = path.join(dir, f)
  if (!fs.existsSync(p)) {
    console.log(f, 'MISSING')
    continue
  }
  const png = PNG.sync.read(fs.readFileSync(p))
  let clear = 0
  let black = 0
  let curve = 0
  let minX = png.width
  let minY = png.height
  let maxX = 0
  let maxY = 0
  for (let y = 0; y < png.height; y += 2) {
    for (let x = 0; x < png.width; x += 2) {
      const i = (png.width * y + x) << 2
      const a = png.data[i + 3]
      const r = png.data[i]
      const g = png.data[i + 1]
      const b = png.data[i + 2]
      if (a < 10) {
        clear += 1
        continue
      }
      if (r < 22 && g < 22 && b < 22) {
        black += 1
        continue
      }
      curve += 1
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x > maxX) maxX = x
      if (y > maxY) maxY = y
    }
  }
  console.log(
    `${f} ${png.width}x${png.height} clear=${clear} blackOpaque=${black} curve=${curve} bbox=${minX},${minY}-${maxX},${maxY}`,
  )
}

const svg = fs.readFileSync(path.join(dir, 'kv-paths.svg'), 'utf8')
const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1]
const paths = [...svg.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1])
console.log('kv-paths.svg viewBox=', vb, 'pathCount=', paths.length)
paths.forEach((d, i) => console.log(`path${i} start=${d.slice(0, 48)}`))
