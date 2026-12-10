import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import DrawnFrame from './DrawnFrame'
import { Arrivals, Conversation, Game } from './neighbourhood'
import * as draw from './villageDrawing'
import './Village.css'

// The neighbours' village, drawn with a pen in code (villageDrawing.js):
// Neighbors shows its buildings, a neighbour at each window (`Windows`).
// Places in it open what they hold in a drawn card (`Panel`). The other
// pieces are shared with the temporary /:lang/village-options.

// eslint-disable-next-line react-refresh/only-export-components
export const VILLAGE_WORDS = {
  fr: { inhabitants: (n) => `${n} habitants`, cafe: 'Café', kiosk: 'Kiosque', lodge: 'Loge', bookshop: 'Librairie', poster: 'Qui a écrit ?', drag: 'Tirer pour se promener', scroll: 'Faire défiler →' },
  en: { inhabitants: (n) => `${n} inhabitants`, cafe: 'Café', kiosk: 'Kiosk', lodge: 'Lodge', bookshop: 'Bookshop', poster: 'Who wrote it?', drag: 'Drag to wander', scroll: 'Scroll →' },
}


export function Ink({ parts, w, h }) {
  return (
    <svg className="vo-ink" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {parts.map((p, i) => (
        <path
          key={i}
          d={p.d}
          fill={p.paper ? 'var(--paper)' : 'none'}
          stroke={p.paper ? 'none' : p.red ? 'var(--red)' : 'currentColor'}
          strokeWidth={p.heavy ? 2.4 : p.thin || p.echo ? 0.9 : 1.5}
          opacity={p.echo ? 0.55 : undefined}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  )
}

// A neighbour standing with their feet on `base`, `h` tall.
export function Person({ n, x, base, h, wander, style }) {
  return (
    <figure
      className={`vo-person${wander ? ' vo-person--wander' : ''}`}
      style={{
        left: x - h * 0.33,
        top: base - h,
        width: h * 0.66,
        height: h,
        zIndex: Math.round(base),
        animationDuration: wander ? `${10 + (Math.abs(draw.hash(n.id)) % 12)}s` : undefined,
        animationDelay: wander ? `-${Math.abs(draw.hash(n.id + 'o')) % 12}s` : undefined,
        '--reach': `${h * 0.3}px`,
        ...style,
      }}
    >
      <img
        src={n.small}
        onError={(e) => {
          if (e.currentTarget.src !== n.full) e.currentTarget.src = n.full
        }}
        alt=""
        loading="lazy"
      />
      <figcaption>
        {n.first_name}
        {n.doing && <span>{n.doing}</span>}
      </figcaption>
    </figure>
  )
}

// A place's name, a little drawn label that opens what it holds.
export function Place({ x, y, children, onClick }) {
  return (
    <button type="button" className="vo-place" style={{ left: x, top: y }} onClick={onClick}>
      <DrawnFrame seed={Math.round(x)} wobble={0.5} />
      <span>{children}</span>
    </button>
  )
}

export function Bubble({ x, y, c, onClick, side = 'left' }) {
  return (
    <button type="button" className={`vo-bubble vo-bubble--${side}`} style={{ left: x, top: y }} onClick={onClick}>
      <DrawnFrame seed={c.body.length} wobble={0.5} />
      <span className="vo-bubble-text">{c.body}</span>
      <span className="vo-bubble-who">{c.first_name}</span>
    </button>
  )
}

// What a place holds, over the village.
export function Panel({ open, onClose, d, w, lang }) {
  useEffect(() => {
    if (!open) return
    const key = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="vo-panel" role="dialog">
      <DrawnFrame seed={3} />
      <button type="button" className="vo-panel-close" onClick={onClose}>×</button>
      {open === 'arrivals' && <Arrivals neighbours={d.neighbours} w={w} lang={lang} max={5} />}
      {open === 'conversation' && <Conversation comments={d.comments} w={w} lang={lang} />}
      {open === 'game' && <Game w={w} />}
    </div>
  )
}

// A scene drawn at a fixed size, scaled to the width it is given; below
// `min` it stays at that scale and scrolls sideways.
export function Fit({ w, h, min = 0, children, className = '' }) {
  const ref = useRef(null)
  const [scale, setScale] = useState(1)
  useLayoutEffect(() => {
    const el = ref.current
    const observer = new ResizeObserver(() => setScale(Math.max(min, el.clientWidth / w)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [w, min])
  return (
    <div ref={ref} className={`vo-fit ${className}`}>
      <div className="vo-fit-room" style={{ width: w * scale, height: h * scale }}>
        <div className="vo-scene" style={{ width: w, height: h, transform: `scale(${scale})` }}>
          {children}
        </div>
      </div>
    </div>
  )
}

// The street (C on /:lang/village-options, then drawn larger): buildings of
// every kind side by side (villageDrawing.js's `building`), a neighbour at
// each window, enough of them for everyone, scrolled sideways (the wheel,
// a drag, a swipe). On the ground floor the concierge's lodge (the new
// neighbours), the café (the conversation; a neighbour who commented has a
// bubble at their window) and the bookshop (the game of the day).
const KINDS = {
  mansard: { floors: [3, 3], cols: [3, 3] },
  timber: { floors: [2, 3], cols: [2, 2] },
  stepped: { floors: [2, 3], cols: [2, 3] },
  flat: { floors: [3, 4], cols: [3, 3] },
  cottage: { floors: [1, 1], cols: [2, 2] },
}
const WIN = { w: 60, h: 80 }

export function Windows({ d, open }) {
  const { lang } = useParams()
  const v = VILLAGE_WORDS[lang] ?? VILLAGE_WORDS.en
  const { neighbours, comments } = d
  const BASE = 680
  const H = BASE + 80
  const scene = useMemo(() => {
    const r = draw.rng(41)
    const parts = []
    const windows = []
    const places = []
    const pick = ([a, b]) => a + Math.floor(r() * (b - a + 1))
    let x = 40
    let last = ''
    for (let b = 0; b < 8 || windows.length < neighbours.length + 2; b++) {
      const names = Object.keys(KINDS).filter((k) => k !== last && !(b < 3 && k === 'cottage'))
      const kind = names[Math.floor(r() * names.length)]
      last = kind
      const ground = b === 0 ? 'door' : b === 1 ? 'cafe' : b === 3 ? 'shop' : r() < 0.2 ? 'shop' : 'door'
      const home = draw.building(x, BASE, r, { kind, floors: pick(KINDS[kind].floors), cols: pick(KINDS[kind].cols), win: WIN, ground })
      // Paper behind it, so a neighbour's lines don't run through.
      parts.push({ d: `M ${x} ${BASE} V ${home.top} H ${x + home.width} V ${BASE} Z`, paper: true, under: true })
      parts.push(...home.parts)
      windows.push(...home.windows)
      if (b === 0) places.push({ kind: 'arrivals', label: v.lodge, ...home.opening })
      if (b === 1) places.push({ kind: 'conversation', label: v.cafe, ...home.opening })
      if (b === 3) places.push({ kind: 'game', label: v.bookshop, ...home.opening })
      x += home.width
      const gap = r()
      if (gap >= 0.45 && gap < 0.75) {
        parts.push(...draw.tree(x + 56, BASE, 120 + r() * 40, r))
        x += 112
      } else if (gap >= 0.75) {
        parts.push(...draw.lamp(x + 22, BASE + 30, r))
        x += 44
      }
    }
    const W = x + 60
    parts.push(...draw.sketch([[0, BASE], [W, BASE]], r, 2))
    parts.push({ d: draw.wander(0, W, BASE + 34, 3, r, 120) })
    for (let k = 30; k < W; k += 40 + r() * 60) parts.push({ d: draw.pen([[k, BASE + 50 + r() * 12], [k + 8 + r() * 8, BASE + 50 + r() * 12]], r, 0.3), thin: true })
    for (let cx = 200; cx < W; cx += 700 + r() * 500) parts.push(draw.cloud(cx, 40 + r() * 30, 110 + r() * 80, r))
    for (let bx = 500; bx < W; bx += 900 + r() * 600) parts.push(draw.bird(bx, 50 + r() * 30, r), draw.bird(bx + 18, 42 + r() * 30, r))
    // Drawn curtains in the windows no one is at yet.
    windows.slice(neighbours.length).forEach((s) => {
      parts.push({ d: draw.pen([[s.x + 2, s.y + 4], [s.x + s.w * 0.35, s.y + s.h * 0.5], [s.x + 4, s.y + s.h - 2]], r, 0.5), thin: true })
      parts.push({ d: draw.pen([[s.x + s.w - 2, s.y + 4], [s.x + s.w * 0.65, s.y + s.h * 0.5], [s.x + s.w - 4, s.y + s.h - 2]], r, 0.5), thin: true })
    })
    return { parts, windows: windows.map((s, i) => ({ ...s, n: neighbours[i] })), places, W }
  }, [neighbours, v])

  const ref = useStreetScroll()
  const byUser = Object.fromEntries(comments.map((c) => [c.user_id, c]))
  return (
    <div className="vo-row" ref={ref}>
      <div className="vo-canvas" style={{ width: scene.W, height: H }}>
        <Ink parts={scene.parts.filter((p) => p.under)} w={scene.W} h={H} />
        {scene.windows.map(({ x, y, w, h, n }, i) =>
          n ? (
            <figure key={i} className="vo-window" style={{ left: x, top: y, width: w, height: h }}>
              <img src={n.small} onError={(e) => e.currentTarget.src !== n.full && (e.currentTarget.src = n.full)} alt="" loading="lazy" draggable="false" />
              <figcaption>
                {n.first_name}
                {n.doing && <span>{n.doing}</span>}
              </figcaption>
            </figure>
          ) : null,
        )}
        <Ink parts={scene.parts.filter((p) => !p.under)} w={scene.W} h={H} />
        {scene.windows
          .filter((s) => s.n && byUser[s.n.id])
          .slice(0, 3)
          .map((s) => (
            <Bubble key={s.n.id} c={byUser[s.n.id]} x={s.x + s.w + 10} y={s.y - 40} onClick={() => open('conversation')} />
          ))}
        {scene.places.map((p) => (
          <Place key={p.kind} x={p.x - 34} y={p.y - 12} onClick={() => open(p.kind)}>{p.label}</Place>
        ))}
      </div>
    </div>
  )
}

// A row that scrolls sideways: the wheel moves it on (until it ends, when
// the page scrolls again), and a mouse can drag it; a click after a drag
// is let go.
function useStreetScroll() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const wheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      const max = el.scrollWidth - el.clientWidth
      if ((e.deltaY > 0 && el.scrollLeft >= max - 1) || (e.deltaY < 0 && el.scrollLeft <= 0)) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }
    let drag = null
    const down = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      drag = { x: e.clientX, left: el.scrollLeft, moved: false }
    }
    const move = (e) => {
      if (!drag) return
      const dx = e.clientX - drag.x
      if (Math.abs(dx) > 4) drag.moved = true
      if (drag.moved) {
        el.scrollLeft = drag.left - dx
        el.classList.add('vo-row--dragging')
      }
    }
    const up = () => {
      if (drag?.moved) {
        const stop = (e) => {
          e.stopPropagation()
          e.preventDefault()
        }
        el.addEventListener('click', stop, { capture: true, once: true })
        setTimeout(() => el.removeEventListener('click', stop, { capture: true }), 0)
      }
      drag = null
      el.classList.remove('vo-row--dragging')
    }
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [])
  return ref
}

