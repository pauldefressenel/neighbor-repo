// Writes dist/sitemap.xml after `vite build`: the static routes for both
// languages plus every article in Sanity. Framer served a sitemap, so the
// cutover shouldn't lose one. A Sanity outage degrades to static routes only
// rather than failing the deploy.
import { writeFileSync, existsSync } from 'node:fs'
import { createClient } from '@sanity/client'
import { ABOUT_OPEN, FIVE_OPEN, NEIGHBORHOOD_OPEN, RUBRIQUES, rubriqueOf } from '../src/sections.js'
import { SANITY } from '../shared/sanity.js'

const ORIGIN = 'https://www.theneighborr.com'
const LANGS = ['en', 'fr']

if (!existsSync('dist')) {
  console.error('sitemap: dist/ not found — run vite build first')
  process.exit(1)
}

const client = createClient({ ...SANITY, useCdn: true })

const urls = []
for (const lang of LANGS) {
  urls.push(`/${lang}`)
  urls.push(`/${lang}/manifesto`)
  if (ABOUT_OPEN) urls.push(`/${lang}/about`)
  urls.push(`/${lang}/privacy`)
  if (NEIGHBORHOOD_OPEN) urls.push(`/${lang}/neighborhood`)
  for (const { value } of RUBRIQUES) urls.push(`/${lang}/${value}`)
  if (FIVE_OPEN) urls.push(`/${lang}/five`) // the website's own rubrique (src/five.js)
}

let articles = []
try {
  articles = await client.fetch(
    `*[_type == "article" && defined(slug.current)]{ language, section, "slug": slug.current, publishedAt, _updatedAt }`
  )
} catch (err) {
  console.warn(`sitemap: could not fetch articles (${err.message}); writing static routes only`)
}

const entries = urls.map((path) => ({ loc: path }))
for (const a of articles) {
  if (!LANGS.includes(a.language) || !RUBRIQUES.some((r) => r.sanity.includes(a.section))) continue
  entries.push({ loc: `/${a.language}/${rubriqueOf(a.section)}/${a.slug}`, lastmod: a._updatedAt || a.publishedAt })
}

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries.map(({ loc, lastmod }) =>
    `  <url><loc>${escape(ORIGIN + encodeURI(loc))}</loc>${lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : ''}</url>`
  ),
  '</urlset>',
  '',
].join('\n')

writeFileSync('dist/sitemap.xml', xml)
console.log(`sitemap: ${entries.length} urls (${articles.length} articles)`)
