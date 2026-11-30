import { useEffect, useState } from 'react'

// Dark mode: a card's illustration without its paper. The drawings are in
// colour on an opaque #FFFFF2 (or white) ground, which showed as a pale box
// on the dark page. Only the ground that reaches the image's edges is taken
// away, as a paint bucket would from each edge: whites inside the drawing
// (a shirt, a sky between lines) stay. Where the paper fades into the ink
// (anti-aliasing, the edge of a wash) the pixel is made partly transparent
// and the paper taken out of its colour, so no pale fringe is left.
//
// The image is read through a canvas, so the Sanity CDN must allow the
// site's origin (it does for the origins in the project's CORS list). If it
// can't be read, the drawing is shown as it is, box and all.

// How far from the paper a pixel may be (its largest channel difference, out
// of 1) and still be paper: fully below LO, partly up to HI.
const LO = 0.035
const HI = 0.12

const cache = new Map()

function load(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

// The paper's colour: the average of a small square in each corner.
function paperColour(data, w, h) {
  const sum = [0, 0, 0]
  let n = 0
  const S = Math.max(1, Math.min(6, Math.floor(Math.min(w, h) / 20)))
  for (const [x0, y0] of [[0, 0], [w - S, 0], [0, h - S], [w - S, h - S]]) {
    for (let y = y0; y < y0 + S; y++) {
      for (let x = x0; x < x0 + S; x++) {
        const i = (y * w + x) * 4
        sum[0] += data[i]; sum[1] += data[i + 1]; sum[2] += data[i + 2]; n++
      }
    }
  }
  return sum.map((v) => v / n)
}

async function strip(src) {
  const img = await load(src)
  const w = img.naturalWidth
  const h = img.naturalHeight
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0)
  const pixels = ctx.getImageData(0, 0, w, h)
  const data = pixels.data
  const paper = paperColour(data, w, h)
  const distance = (p) => Math.max(
    Math.abs(data[p * 4] - paper[0]),
    Math.abs(data[p * 4 + 1] - paper[1]),
    Math.abs(data[p * 4 + 2] - paper[2]),
  ) / 255

  // Flood from every edge pixel that is paper, through paper.
  const seen = new Uint8Array(w * h)
  const stack = new Int32Array(w * h)
  let top = 0
  const push = (p) => {
    if (!seen[p] && data[p * 4 + 3] > 0 && distance(p) < HI) {
      seen[p] = 1
      stack[top++] = p
    }
  }
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x) }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1) }
  while (top) {
    const p = stack[--top]
    const x = p % w
    if (x > 0) push(p - 1)
    if (x < w - 1) push(p + 1)
    if (p >= w) push(p - w)
    if (p < w * (h - 1)) push(p + w)
  }

  // Paper goes; its fringe keeps only what isn't paper.
  for (let p = 0; p < w * h; p++) {
    if (!seen[p]) continue
    const i = p * 4
    const a = Math.min(1, Math.max(0, (distance(p) - LO) / (HI - LO)))
    if (a === 0) {
      data[i + 3] = 0
      continue
    }
    for (let c = 0; c < 3; c++) {
      data[i + c] = Math.min(255, Math.max(0, paper[c] + (data[i + c] - paper[c]) / a))
    }
    data[i + 3] = Math.round(data[i + 3] * a)
  }
  ctx.putImageData(pixels, 0, 0)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  return URL.createObjectURL(blob)
}

// The paperless image's URL, made once per image and kept for the visit.
export function paperless(src) {
  if (!cache.has(src)) cache.set(src, strip(src))
  return cache.get(src)
}

const isDark = () => document.documentElement.dataset.theme === 'dark'

// Whether the page is in dark mode, following the switch (ThemeToggle.jsx).
export function useDark() {
  const [dark, setDark] = useState(isDark)
  useEffect(() => {
    const observer = new MutationObserver(() => setDark(isDark()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [])
  return dark
}

// For an <img>: in dark mode, the paperless image once it is ready (until
// then the drawing waits unseen), else the image itself. `null` while
// waiting.
export function usePaperless(src) {
  const dark = useDark()
  const [made, setMade] = useState(null) // { src, url } or { src, failed }
  useEffect(() => {
    if (!dark || made?.src === src) return
    let live = true
    paperless(src).then(
      (url) => live && setMade({ src, url }),
      () => live && setMade({ src, failed: true }),
    )
    return () => { live = false }
  }, [dark, src, made])
  if (!dark) return src
  if (made?.src !== src) return null
  return made.url ?? src
}
