import fs from 'node:fs'
const j = fs.readFileSync('dist/assets/index-C97stdyh.js', 'utf8')
console.log('data:webp count', (j.match(/data:image\/webp/g) || []).length)
console.log('progress-2 import present?', j.includes('progress-2') || j.includes('kv-progress-2'))
console.log('progress-3?', j.includes('kv-progress-3'))
console.log('progress-4?', j.includes('kv-progress-4'))
// show nearby ribbon asset pattern
const assets = [...j.matchAll(/assets\/kv-[a-z0-9_.-]+/gi)].map((m) => m[0])
console.log('kv assets in js', [...new Set(assets)])
