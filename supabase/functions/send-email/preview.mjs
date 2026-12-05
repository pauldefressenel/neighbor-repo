// Writes preview.html beside this file: the letter as it arrives, in French
// and English, with a code filled in, to look at in a browser before
// deploying. Its boxes come from the website's dev server (npm run dev),
// since they aren't online until the site is deployed.
//   node supabase/functions/send-email/preview.mjs
import { writeFileSync } from 'node:fs'
import { letter } from './letter.js'

const ASSETS = 'http://localhost:5173/email'

const cases = [
  ['fr', 'Français'],
  ['en', 'English'],
]

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
const frames = cases
  .map(([lang, label]) => {
    const { subject, html } = letter({ lang, code: '482913', assets: ASSETS })
    return `<figure><figcaption>${label} — <b>${subject}</b></figcaption><iframe srcdoc="${escape(html)}"></iframe></figure>`
  })
  .join('')

writeFileSync(
  new URL('./preview.html', import.meta.url),
  `<!doctype html><html><head><meta charset="utf-8"><title>Code E-mail Preview</title>
<style>body{margin:0;padding:30px;background:#E7E5DA;font-family:-apple-system,system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:30px;justify-content:center}
figure{margin:0}figcaption{font-size:14px;color:#555;margin:0 0 8px}iframe{width:600px;max-width:90vw;height:360px;border:0;border-radius:12px;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.12)}</style>
</head><body>${frames}</body></html>`,
)
