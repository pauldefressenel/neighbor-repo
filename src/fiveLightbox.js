// A Five painting full screen (FivePainterPage.jsx): the clicked painting
// grows from its place to fill the window over the paper, its title and
// painter, year and size under it. The arrow keys go through the painter's
// five; Escape, or a click anywhere, closes it, the painting shrinking back
// to its place (or fading, if another one was being shown). While it is open
// `lb-open` is on the body, and the page's own wheel and keys stand still.
//
// `paint(k)` gives painting k's { src, small, ratio, title, caption }.

const PAD_MIN = 16
const CAPTION = 64 // px kept under the painting for its caption

function fit(ratio) {
  const pad = Math.max(PAD_MIN, innerWidth * 0.04)
  const mw = innerWidth - 2 * pad
  const mh = innerHeight - 2 * pad - CAPTION
  let w = mw
  let h = w / ratio
  if (h > mh) {
    h = mh
    w = h * ratio
  }
  return { left: (innerWidth - w) / 2, top: pad + (mh - h) / 2, width: w, height: h }
}

const place = (el, r) => Object.assign(el.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` })

function caption(cap, p, r) {
  cap.replaceChildren()
  const title = document.createElement('i')
  title.textContent = p.title
  const line = document.createElement('span')
  line.textContent = p.caption
  cap.append(title, line)
  cap.style.top = `${r.top + r.height + 18}px`
}

// The large copy, once it has arrived.
function sharpen(img, full) {
  if (img.src.endsWith(full)) return
  img.dataset.want = full
  const hi = new Image()
  hi.onload = () => { if (img.isConnected && img.dataset.want === full) img.src = full }
  hi.src = full
}

export function openLightbox(from, start, paint, count) {
  if (document.body.classList.contains('lb-open')) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let k = start
  const lb = document.createElement('div')
  lb.className = 'lb'
  const cap = document.createElement('div')
  cap.className = 'lb-cap'
  lb.append(cap)
  const big = new Image()
  big.className = 'lb-img'
  big.alt = paint(k).title
  // Already loaded, so it starts growing at once.
  big.src = from.currentSrc || from.src
  sharpen(big, paint(k).src)
  let r = fit(paint(k).ratio)
  place(big, r)
  caption(cap, paint(k), r)
  document.body.append(lb, big)
  document.body.classList.add('lb-open')

  // From where it stood on the page to its place full screen.
  const was = from.getBoundingClientRect()
  big.style.transition = 'none'
  big.style.transform = `translate(${was.left - r.left}px, ${was.top - r.top}px) scale(${was.width / r.width})`
  big.getBoundingClientRect()
  big.style.transition = ''
  from.style.visibility = 'hidden'
  requestAnimationFrame(() => {
    big.style.transform = 'none'
    lb.classList.add('on')
  })

  const show = (next) => {
    k = (next + count) % count
    const p = paint(k)
    big.style.opacity = 0
    cap.style.opacity = 0
    setTimeout(() => {
      r = fit(p.ratio)
      big.style.transition = 'opacity .35s ease'
      place(big, r)
      big.src = p.small
      big.alt = p.title
      sharpen(big, p.src)
      caption(cap, p, r)
      big.style.opacity = 1
      cap.style.opacity = 1
      setTimeout(() => { big.style.transition = '' }, 360)
    }, reduce ? 0 : 250)
  }

  const close = () => {
    removeEventListener('keydown', key)
    removeEventListener('resize', resize)
    lb.classList.remove('on')
    if (k === start && from.isConnected) {
      const to = big.getBoundingClientRect()
      const back = from.getBoundingClientRect()
      big.style.transform = `translate(${back.left - to.left}px, ${back.top - to.top}px) scale(${back.width / to.width})`
    } else {
      big.style.opacity = 0
    }
    setTimeout(() => {
      from.style.visibility = ''
      lb.remove()
      big.remove()
      document.body.classList.remove('lb-open')
    }, reduce ? 0 : 700)
  }

  const key = (e) => {
    if (e.key === 'Escape') close()
    if (e.key === 'ArrowRight') show(k + 1)
    if (e.key === 'ArrowLeft') show(k - 1)
  }
  const resize = () => {
    r = fit(paint(k).ratio)
    place(big, r)
    cap.style.top = `${r.top + r.height + 18}px`
  }
  addEventListener('keydown', key)
  addEventListener('resize', resize)
  lb.addEventListener('click', close)
  big.addEventListener('click', close)
}
