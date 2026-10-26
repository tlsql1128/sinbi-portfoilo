import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const GALLERY = path.join(ROOT, 'src', 'assets', 'images', 'gallery')
const RASTER_RE = /\.(png|jpe?g)$/i

/**
 * Dev-only: when a new/changed PNG|JPG appears under gallery/,
 * run WebP conversion so import.meta.glob can pick up the result.
 */
export function galleryConvertPlugin(): Plugin {
  let timer: ReturnType<typeof setTimeout> | null = null
  let running = false
  let pending = false

  const runConvert = () => {
    if (running) {
      pending = true
      return
    }
    running = true
    const child = spawn(process.execPath, [path.join(__dirname, 'convert-gallery-images.mjs')], {
      cwd: ROOT,
      stdio: 'inherit',
    })
    child.on('exit', () => {
      running = false
      if (pending) {
        pending = false
        runConvert()
      }
    })
  }

  const schedule = () => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(runConvert, 600)
  }

  return {
    name: 'gallery-convert',
    apply: 'serve',
    configureServer(server) {
      server.watcher.add(GALLERY)
      server.watcher.on('add', (file) => {
        if (file.includes(`${path.sep}gallery${path.sep}`) && RASTER_RE.test(file)) schedule()
      })
      server.watcher.on('change', (file) => {
        if (file.includes(`${path.sep}gallery${path.sep}`) && RASTER_RE.test(file)) schedule()
      })
    },
  }
}
