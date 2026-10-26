/**
 * Reorganize src/assets/images by usage and delete unused files.
 *
 * Structure:
 *   images/intro/       intro screen
 *   images/wallpaper/   KV backgrounds / thumbs / videos
 *   images/ribbon/      ribbon animation frames
 *   images/folders/     desktop Projects/About icons
 *   images/pins/        showcase pin icons
 *   images/tools/       dock + tool modal icons + QR
 *   images/ui/          UI chrome (arrows)
 *   images/projects/    project case images (unchanged)
 */
import fs from 'fs'
import path from 'path'

const ROOT = path.resolve('src/assets/images')
const SRC = path.resolve('src')

const MOVE_MAP = {
  // intro
  'intro.png': 'intro/intro.png',

  // wallpaper / theme backgrounds
  'kv.png': 'wallpaper/kv.png',
  'kv-1.png': 'wallpaper/kv-1.png',
  'kv-2.png': 'wallpaper/kv-2.png',
  'pl.webp': 'wallpaper/pl.webp',
  'we.webp': 'wallpaper/we.webp',
  'kv.mp4': 'wallpaper/kv.mp4',
  'fl.mp4': 'wallpaper/fl.mp4',

  // ribbon
  'kv-ribbon-1.webp': 'ribbon/kv-ribbon-1.webp',
  'kv-ribbon-2.webp': 'ribbon/kv-ribbon-2.webp',
  'kv-ribbon-3.webp': 'ribbon/kv-ribbon-3.webp',
  'kv-ribbon-4.webp': 'ribbon/kv-ribbon-4.webp',
  'kv-progress-1.webp': 'ribbon/kv-progress-1.webp',
  'kv-progress-2.webp': 'ribbon/kv-progress-2.webp',
  'kv-progress-3.webp': 'ribbon/kv-progress-3.webp',
  'kv-progress-4.webp': 'ribbon/kv-progress-4.webp',

  // folders (production icons only)
  'kv-folder-au-pr.webp': 'folders/kv-folder-au-pr.webp',
  'kv-folder-au-ab.webp': 'folders/kv-folder-au-ab.webp',
  'kv-folder-fl-pr.webp': 'folders/kv-folder-fl-pr.webp',
  'kv-folder-fl-ab.webp': 'folders/kv-folder-fl-ab.webp',
  'kv-folder-we-pr.webp': 'folders/kv-folder-we-pr.webp',
  'kv-folder-we-ab.webp': 'folders/kv-folder-we-ab.webp',
  'kv-folder-flo-pr.webp': 'folders/kv-folder-flo-pr.webp',
  'kv-folder-flo-ab.webp': 'folders/kv-folder-flo-ab.webp',

  // pins
  'cheongyeon.webp': 'pins/cheongyeon.webp',
  'poppi.webp': 'pins/poppi.webp',
  'sentinelarospace.webp': 'pins/sentinelarospace.webp',
  'washfactory.webp': 'pins/washfactory.webp',

  // tools / dock
  'tool-call.webp': 'tools/tool-call.webp',
  'tool-pdf.webp': 'tools/tool-pdf.webp',
  'tool-cap.webp': 'tools/tool-cap.webp',
  'tool-clu.webp': 'tools/tool-clu.webp',
  'tool-cur.webp': 'tools/tool-cur.webp',
  'tool-fig.webp': 'tools/tool-fig.webp',
  'tool-git.webp': 'tools/tool-git.webp',
  'tool-gmi.webp': 'tools/tool-gmi.webp',
  'tool-gpt.webp': 'tools/tool-gpt.webp',
  'tool-pho.webp': 'tools/tool-pho.webp',
  'tool-sla.webp': 'tools/tool-sla.webp',
  'qr.webp': 'tools/qr.webp',

  // ui
  'Arrow.svg': 'ui/Arrow.svg',
}

/** Intermediate / superseded / temp — safe to delete (not imported). */
const DELETE_EXACT = new Set([
  'aboutme.webp',
  'projects.webp',
  'au-ab.webp',
  'au-pr.webp',
  'fl-ab.webp',
  'fl-pr.webp',
  'flo-ab.webp',
  'flo-pr.webp',
  'we-ab.webp',
  'we-pr.webp',
  '1.png',
  '2.png',
  '3.png',
  '4.png',
  'kv-2-layer-0.png',
  'kv-2-layer-1.png',
  'kv-2-layer-2.png',
  'kv-paths.svg',
])

const DELETE_DIRS = ['_norm', '_norm2', '_folder_norm_tmp']

const IMPORT_REPLACEMENTS = [
  // paths relative from components/HeroKV/*
  ["../../assets/images/intro.png", "../../assets/images/intro/intro.png"],
  ["../../assets/images/kv.png", "../../assets/images/wallpaper/kv.png"],
  ["../../assets/images/kv-1.png", "../../assets/images/wallpaper/kv-1.png"],
  ["../../assets/images/kv-2.png", "../../assets/images/wallpaper/kv-2.png"],
  ["../../assets/images/pl.webp", "../../assets/images/wallpaper/pl.webp"],
  ["../../assets/images/we.webp", "../../assets/images/wallpaper/we.webp"],
  ["../../assets/images/kv.mp4", "../../assets/images/wallpaper/kv.mp4"],
  ["../../assets/images/fl.mp4", "../../assets/images/wallpaper/fl.mp4"],
  ["../../assets/images/kv-ribbon-", "../../assets/images/ribbon/kv-ribbon-"],
  ["../../assets/images/kv-progress-", "../../assets/images/ribbon/kv-progress-"],
  ["../../assets/images/kv-folder-", "../../assets/images/folders/kv-folder-"],
  ["../../assets/images/cheongyeon.webp", "../../assets/images/pins/cheongyeon.webp"],
  ["../../assets/images/poppi.webp", "../../assets/images/pins/poppi.webp"],
  ["../../assets/images/sentinelarospace.webp", "../../assets/images/pins/sentinelarospace.webp"],
  ["../../assets/images/washfactory.webp", "../../assets/images/pins/washfactory.webp"],
  ["../../assets/images/tool-", "../../assets/images/tools/tool-"],
  ["../../assets/images/qr.webp", "../../assets/images/tools/qr.webp"],
  ["../../assets/images/Arrow.svg", "../../assets/images/ui/Arrow.svg"],
  // paths relative from data/*
  ["../assets/images/tool-", "../assets/images/tools/tool-"],
  ["../assets/images/qr.webp", "../assets/images/tools/qr.webp"],
  // paths relative from intro/*
  ["../assets/images/intro.png", "../assets/images/intro/intro.png"],
]

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name)
    if (ent.isDirectory()) walk(p, files)
    else files.push(p)
  }
  return files
}

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
}

function moveFile(fromRel, toRel) {
  const from = path.join(ROOT, fromRel)
  const to = path.join(ROOT, toRel)
  if (!fs.existsSync(from)) {
    console.log('skip missing', fromRel)
    return false
  }
  if (path.resolve(from) === path.resolve(to)) return false
  ensureDir(to)
  if (fs.existsSync(to)) fs.unlinkSync(to)
  fs.renameSync(from, to)
  console.log('move', fromRel, '->', toRel)
  return true
}

function updateImports() {
  const files = walk(SRC).filter((f) => /\.(ts|tsx|js|jsx|css)$/.test(f) && !f.includes(`${path.sep}assets${path.sep}`))
  let changed = 0
  for (const file of files) {
    let text = fs.readFileSync(file, 'utf8')
    let next = text
    for (const [a, b] of IMPORT_REPLACEMENTS) {
      if (next.includes(a)) next = next.split(a).join(b)
    }
    if (next !== text) {
      fs.writeFileSync(file, next)
      changed++
      console.log('update', path.relative(process.cwd(), file))
    }
  }
  console.log('files updated:', changed)
}

function deleteUnused() {
  for (const name of DELETE_EXACT) {
    const p = path.join(ROOT, name)
    if (fs.existsSync(p)) {
      fs.unlinkSync(p)
      console.log('delete', name)
    }
  }
  for (const dir of DELETE_DIRS) {
    const p = path.join(ROOT, dir)
    if (fs.existsSync(p)) {
      fs.rmSync(p, { recursive: true, force: true })
      console.log('delete dir', dir)
    }
  }
}

// 1) delete unused first (temps + superseded)
deleteUnused()

// 2) move used files into category folders
for (const [from, to] of Object.entries(MOVE_MAP)) {
  moveFile(from, to)
}

// 3) rewrite imports
updateImports()

console.log('done')
