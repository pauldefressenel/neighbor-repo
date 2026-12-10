import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import DrawnFrame from './DrawnFrame'
import { Bubble, Fit, Ink, Panel, Person, Place, Windows, VILLAGE_WORDS as WORDS } from './Village'
import { NEIGHBOURHOOD_WORDS as W, useNeighbourhood } from './neighbourhood'
import * as draw from './villageDrawing'
import './VillageOptionsPage.css'

// TEMPORARY: the neighbours in a village rather than behind a window,
// /:lang/village-options. Four villages, drawn with a pen in code
// (villageDrawing.js), peopled with the real neighbours. In each, places
// hold the rest of the page: the café the conversation (its latest
// comments as speech bubbles), the kiosk the game of the day, the entrance
// sign or the concierge's lodge the new neighbours. Delete this file, its
// CSS, villageDrawing.js and the route once one is chosen (and only when
// asked).

const OPTIONS = {
  A: 'La rue : une longue rue qui défile de côté, chaque voisin devant sa maison, les nouveaux avec leurs cartons',
  B: 'La carte : le village vu d’en haut, qu’on parcourt en le tirant, la place au milieu',
  C: 'Les fenêtres : des immeubles, un voisin à chaque fenêtre, la loge de la concierge, le café en bas',
  D: 'La place : un jour de fête, tout le monde sur la place, les plus proches plus grands',
}

const NEW_DAYS = 30
const SQ = { x: 1200, y: 860, rx: 330, ry: 230 } // B's square

const isNew = (n, now) => now - new Date(n.created_at) < NEW_DAYS * 864e5

// A: the street, scrolled sideways.
function Street({ d, v, open }) {
  const { neighbours, comments } = d
  const ref = useRef(null)
  const [now] = useState(() => Date.now())
  const H = 440
  const BASE = 340
  const scene = useMemo(() => {
    const r = draw.rng(11)
    const parts = []
    const people = []
    const extras = []
    let x = 60
    parts.push(...draw.sign(x, BASE, 210, r))
    extras.push({ kind: 'sign', x })
    x += 270
    neighbours.forEach((n, i) => {
      if (i === 5) {
        parts.push(...draw.cafe(x, BASE, 260, 190, r))
        extras.push({ kind: 'cafe', x, w: 260 })
        x += 300
      }
      if (i === 15) {
        parts.push(...draw.kiosk(x + 40, BASE, r))
        extras.push({ kind: 'kiosk', x: x + 40 })
        x += 120
      }
      const w = 90 + r() * 70
      const h = r() < 0.35 ? 140 + r() * 40 : 80 + r() * 40
      const home = draw.house(x, BASE, w, h, r)
      parts.push(...home.parts)
      const at = home.door + home.doorW / 2 + 22 > x + w - 10 ? home.door - home.doorW / 2 - 22 : home.door + home.doorW / 2 + 22
      people.push({ n, x: at, base: BASE + 6, h: 104 })
      if (isNew(n, now)) parts.push(...draw.parcel(at + 22, BASE + 6, r))
      x += w + 18 + r() * 24
      const gap = r()
      if (gap < 0.25) {
        parts.push(...draw.tree(x + 20, BASE, 90 + r() * 40, r))
        x += 50
      } else if (gap < 0.4) {
        parts.push(...draw.lamp(x + 10, BASE + 10, r))
        x += 30
      }
    })
    const width = x + 200
    parts.push({ d: draw.wander(0, width, BASE, 2, r, 90) })
    parts.push({ d: draw.wander(0, width, BASE + 42, 3, r, 120), thin: true })
    for (let cx = 140; cx < width; cx += 500 + r() * 400) parts.push(draw.cloud(cx, 50 + r() * 60, 90 + r() * 80, r))
    for (let bx = 300; bx < width; bx += 700 + r() * 600) parts.push(draw.bird(bx, 70 + r() * 40, r), draw.bird(bx + 18, 62 + r() * 40, r))
    return { parts, people, extras, width }
  }, [neighbours, now])

  // The wheel moves the street on.
  useEffect(() => {
    const el = ref.current
    const wheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      const max = el.scrollWidth - el.clientWidth
      if ((e.deltaY > 0 && el.scrollLeft >= max) || (e.deltaY < 0 && el.scrollLeft <= 0)) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [])

  const cafe = scene.extras.find((e) => e.kind === 'cafe')
  const kiosk = scene.extras.find((e) => e.kind === 'kiosk')
  const sign = scene.extras[0]
  return (
    <div className="vo-street" ref={ref}>
      <div className="vo-canvas" style={{ width: scene.width, height: H }}>
        <Ink parts={scene.parts} w={scene.width} h={H} />
        <button type="button" className="vo-sign" style={{ left: sign.x, top: BASE - 120, width: 210 }} onClick={() => open('arrivals')}>
          <span className="vo-sign-name">The Neighbor</span>
          <span className="vo-sign-count">{v.inhabitants(neighbours.length)}</span>
        </button>
        {cafe && (
          <>
            <Place x={cafe.x + 90} y={BASE - 150} onClick={() => open('conversation')}>{v.cafe}</Place>
            {comments.slice(0, 2).map((c, i) => (
              <Bubble key={c.id} c={c} x={cafe.x - 60 + i * 190} y={BASE - 300 + i * 34} onClick={() => open('conversation')} />
            ))}
          </>
        )}
        {kiosk && <button type="button" className="vo-poster" style={{ left: kiosk.x - 15, top: BASE - 80 }} onClick={() => open('game')}>{v.poster}</button>}
        {scene.people.map((p) => <Person key={p.n.id} {...p} />)}
        <span className="vo-hint" style={{ left: 300, top: H - 40 }}>{v.scroll}</span>
      </div>
    </div>
  )
}

// B: the village seen from above, dragged about.
function MapView({ d, v, open }) {
  const { neighbours, comments } = d
  const W = 2400
  const H = 1700
  const scene = useMemo(() => {
    const r = draw.rng(23)
    const parts = []
    const people = []
    const queue = [...neighbours]
    for (let row = 0; row < 8; row++) {
      const base = 220 + row * 190
      parts.push({ d: draw.wander(0, W, base + 10, 4, r, 140) }, { d: draw.wander(0, W, base + 44, 4, r, 140), thin: true })
      for (let x = 40 + r() * 40; x < W - 120; ) {
        const w = 56 + r() * 34
        const inSquare = Math.abs(x + w / 2 - SQ.x) < SQ.rx + 60 && Math.abs(base - 30 - SQ.y) < SQ.ry + 40
        if (!inSquare) {
          const n = queue.shift()
          if (n) {
            const home = draw.house(x, base, w, 46 + r() * 34, r)
            parts.push(...home.parts)
            people.push({ n, x: x + w + 18, base: base + 4, h: 70 })
          } else if (r() < 0.6) {
            parts.push(...draw.tree(x + w / 2, base, 50 + r() * 30, r))
          }
        }
        x += w + 46 + r() * 40
      }
    }
    // Lanes between the rows.
    for (const lx of [330, 860, 1560, 2080]) {
      const pts = []
      for (let y = 0; y <= H; y += 120) pts.push([lx + (r() - 0.5) * 50, y])
      parts.push({ d: draw.pen(pts, r, 0.6), thin: true }, { d: draw.pen(pts.map(([x, y]) => [x + 30, y]), r, 0.6), thin: true })
    }
    parts.push({ d: `M ${SQ.x - SQ.rx} ${SQ.y} A ${SQ.rx} ${SQ.ry} 0 1 0 ${SQ.x + SQ.rx} ${SQ.y} A ${SQ.rx} ${SQ.ry} 0 1 0 ${SQ.x - SQ.rx} ${SQ.y} Z`, paper: true })
    parts.push({ d: draw.loop(SQ.x, SQ.y, SQ.rx, SQ.ry, r, 1.04, 0.03) })
    parts.push(...draw.fountain(SQ.x, SQ.y + 40, r))
    parts.push(...draw.cafe(SQ.x - 300, SQ.y - 20, 180, 150, r))
    parts.push(...draw.kiosk(SQ.x + 220, SQ.y + 60, r))
    for (let i = 0; i < 6; i++) parts.push(...draw.tree(SQ.x - 280 + i * 112, SQ.y + 200, 60, r))
    return { parts, people }
  }, [neighbours])

  const view = useRef(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const drag = useRef(null)
  useLayoutEffect(() => {
    const el = view.current
    setPos({ x: el.clientWidth / 2 - SQ.x, y: el.clientHeight / 2 - SQ.y })
  }, [])
  const clamp = (p) => {
    const el = view.current
    return {
      x: Math.min(0, Math.max(el.clientWidth - W, p.x)),
      y: Math.min(0, Math.max(el.clientHeight - H, p.y)),
    }
  }
  return (
    <div
      className="vo-map"
      ref={view}
      onPointerDown={(e) => {
        if (e.target.closest('button')) return
        drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => drag.current && setPos(clamp({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y }))}
      onPointerUp={() => (drag.current = null)}
    >
      <div className="vo-canvas" style={{ width: W, height: H, transform: `translate(${pos.x}px, ${pos.y}px)` }}>
        <Ink parts={scene.parts} w={W} h={H} />
        <Place x={SQ.x - 240} y={SQ.y + 10} onClick={() => open('conversation')}>{v.cafe}</Place>
        {comments.slice(0, 2).map((c, i) => (
          <Bubble key={c.id} c={c} x={SQ.x - 420 + i * 40} y={SQ.y - 300 + i * 70} onClick={() => open('conversation')} />
        ))}
        <button type="button" className="vo-poster" style={{ left: SQ.x + 205, top: SQ.y - 20 }} onClick={() => open('game')}>{v.poster}</button>
        <Place x={SQ.x - 30} y={SQ.y - 120} onClick={() => open('arrivals')}>{v.inhabitants(neighbours.length)}</Place>
        {scene.people.map((p) => <Person key={p.n.id} {...p} />)}
      </div>
      <DrawnFrame seed={5} />
      <span className="vo-hint vo-hint--fixed">{v.drag}</span>
    </div>
  )
}

// D: the square on a feast day, everyone out, the nearest drawn larger.
function Square({ d, v, open }) {
  const { neighbours, comments } = d
  const W = 1200
  const H = 720
  const HORIZON = 262
  const scene = useMemo(() => {
    const r = draw.rng(51)
    const parts = []
    for (let x = -10; x < W; ) {
      const w = 50 + r() * 50
      parts.push(...draw.house(x, HORIZON, w, 50 + r() * 60, r).parts)
      x += w + 6 + r() * 14
    }
    parts.push({ d: draw.wander(0, W, HORIZON, 1, r, 80) })
    // The paving, running away to the houses.
    for (let k = -6; k <= 6; k++) parts.push({ d: draw.pen([[600 + k * 70, HORIZON + 4], [600 + k * 260, H]], r, 0.5), thin: true })
    for (let y = HORIZON + 14, g = 10; y < H; y += g, g *= 1.35) parts.push({ d: draw.wander(0, W, y, 1, r, 150), thin: true })
    parts.push({ d: 'M 6 286 H 250 V 562 H 6 Z', paper: true }, ...draw.cafe(20, 560, 210, 260, r))
    parts.push({ d: 'M 528 470 A 72 32 0 0 0 672 470 L 672 420 L 528 420 Z', paper: true }, ...draw.fountain(600, 470, r))
    parts.push({ d: 'M 1058 600 V 470 H 1122 V 600 Z', paper: true }, ...draw.kiosk(1090, 600, r))
    parts.push(...draw.tree(330, HORIZON + 40, 110, r), ...draw.tree(880, HORIZON + 50, 120, r), ...draw.bench(780, 520, r))
    for (let i = 0; i < 5; i++) parts.push(draw.bird(300 + i * 170, 60 + r() * 60, r))
    // Everyone somewhere on the square, clear of the fountain, the café
    // and the kiosk.
    const people = []
    for (const n of neighbours) {
      for (let tries = 0; tries < 30; tries++) {
        const t = Math.sqrt(r())
        const y = HORIZON + 20 + t * (H - HORIZON - 26)
        const x = 30 + r() * (W - 60)
        if (x < 250 && y < 600) continue
        if (((x - 600) / 110) ** 2 + ((y - 470) / 50) ** 2 < 1) continue
        if (x > 1040 && y > 470 && y < 640) continue
        people.push({ n, x, base: y, h: 26 + ((y - HORIZON) / (H - HORIZON)) * 96 })
        break
      }
    }
    return { parts, people }
  }, [neighbours])

  return (
    <Fit w={W} h={H} className="vo-square">
      <Ink parts={scene.parts} w={W} h={H} />
      {scene.people.map((p) => <Person key={p.n.id} {...p} wander />)}
      <Place x={80} y={330} onClick={() => open('conversation')}>{v.cafe}</Place>
      {comments.slice(0, 2).map((c, i) => (
        <Bubble key={c.id} c={c} x={150 + i * 200} y={150 + i * 40} onClick={() => open('conversation')} />
      ))}
      <button type="button" className="vo-poster" style={{ left: 1075, top: 520 }} onClick={() => open('game')}>{v.poster}</button>
      <Place x={520} y={300} onClick={() => open('arrivals')}>{v.inhabitants(neighbours.length)}</Place>
    </Fit>
  )
}

const Facades = ({ d, open }) => <Windows d={d} open={open} />

const VIEWS = { A: Street, B: MapView, C: Facades, D: Square }

export default function VillageOptionsPage() {
  const { lang } = useParams()
  const w = W[lang] ?? W.en
  const v = WORDS[lang] ?? WORDS.en
  const d = useNeighbourhood(lang)
  const [panel, setPanel] = useState(null)
  return (
    <div className="vo">
      {Object.entries(OPTIONS).map(([letter, note]) => {
        const View = VIEWS[letter]
        return (
          <section key={letter} className="vo-option">
            <div className="vo-head">
              <span className="vo-letter">{letter}</span>
              <span className="vo-note">{note}</span>
            </div>
            {d.neighbours.length > 0 && <View d={d} v={v} open={setPanel} />}
          </section>
        )
      })}
      <Panel open={panel} onClose={() => setPanel(null)} d={d} w={w} lang={lang} />
    </div>
  )
}
