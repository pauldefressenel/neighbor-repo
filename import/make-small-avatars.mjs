// Makes the small copy of every portrait in the public `avatars` bucket:
// `<name>.small.png`, 180px high, beside `<name>.webp` (or .png). The
// neighbours' rows on the Voisinage page show 50px portraits, and the
// account panel's card 104px: the full drawings (about 300 KB each) were
// too heavy for 128 of them at once. Supabase's image resizing isn't on
// this project's plan, hence the copies. New portraits get theirs from the
// draw-avatar function as they are drawn; this is for the others.
//
// Dry run by default (lists what it would make); --write uploads. Resizing
// is done by macOS's sips. Skips the portraits that already have theirs.
//
//   SUPABASE_URL=https://btwgwcmxercrdrncqerp.supabase.co SUPABASE_SECRET_KEY=<secret> \
//     node import/make-small-avatars.mjs [--write]
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createClient } from '@supabase/supabase-js'

const HEIGHT = 180
const write = process.argv.includes('--write')
const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env
if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY are needed')
const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY)
const bucket = supabase.storage.from('avatars')

export const smallPath = (path) => path.replace(/\.[a-z]+$/i, '.small.png')

// Every file in the bucket, its folders included.
async function list(prefix = '') {
  const files = []
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await bucket.list(prefix, { limit: 1000, offset })
    if (error) throw error
    for (const item of data) {
      const path = prefix ? `${prefix}/${item.name}` : item.name
      if (item.id === null) files.push(...(await list(path)))
      else files.push(path)
    }
    if (data.length < 1000) return files
  }
}

const all = await list()
const have = new Set(all)
const todo = all.filter((p) => !p.endsWith('.small.png') && !have.has(smallPath(p)))
console.log(`${all.length} files, ${todo.length} portraits without a small copy.`)
if (!write) {
  todo.slice(0, 10).forEach((p) => console.log(`  ${p} -> ${smallPath(p)}`))
  console.log('Dry run: nothing written. Add --write to make them.')
  process.exit(0)
}

const dir = mkdtempSync(join(tmpdir(), 'small-avatars-'))
let done = 0
for (const path of todo) {
  const { data, error } = await bucket.download(path)
  if (error) {
    console.error(`  could not read ${path}: ${error.message}`)
    continue
  }
  const source = join(dir, 'in' + path.slice(path.lastIndexOf('.')))
  const target = join(dir, 'out.png')
  writeFileSync(source, Buffer.from(await data.arrayBuffer()))
  execFileSync('sips', ['-s', 'format', 'png', '--resampleHeight', String(HEIGHT), source, '--out', target], { stdio: 'ignore' })
  const { error: notUp } = await bucket.upload(smallPath(path), readFileSync(target), { contentType: 'image/png', upsert: true })
  if (notUp) console.error(`  could not write ${smallPath(path)}: ${notUp.message}`)
  else done++
}
console.log(`${done} small copies made.`)
