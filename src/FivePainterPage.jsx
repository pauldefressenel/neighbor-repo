import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Arrow from './Arrow'
import { cm, findPainter, paintingSmall, paintingSrc } from './five'
import { i18n } from './i18n'
import { openLightbox } from './fiveLightbox'
import './FivePainterPage.css'

// A painter's page in Five (`/:lang/five/:painter`), filling the window
// under the header, with no footer. On the left, set as a card: the red
// category, the painter, six sentences on them, then their five paintings as
// a numbered list (the one in view in ink, its number red; the others faint).
// On the right, that painting as large as the room allows, with its wall
// label beside it at its foot: painter, life, title in italic and year,
// medium and size, museum. The wheel, the arrow keys, a swipe or a title
// moves from one painting to the next, crossfading; a click on the painting
// opens it full screen (fiveLightbox.js). A back arrow, as on an article,
// goes to Five.
export default function FivePainterPage() {
  const { lang, painter: id } = useParams()
  const t = i18n[lang] ?? i18n.en
  const painter = findPainter(id)
  const [current, setCurrent] = useState(0)
  // The paintings loaded so far: the one in view and its neighbours, so the
  // next step is instant. Each shows its small copy until the large one has
  // arrived.
  const [loaded, setLoaded] = useState(() => new Set([0, 1]))
  const [sharp, setSharp] = useState(() => new Set())
  const works = painter?.paintings ?? []

  // The painting in view, for the listeners below.
  const at = useRef(0)
  const go = (k) => {
    if (k < 0 || k >= works.length) return
    at.current = k
    setCurrent(k)
    setLoaded((s) => new Set([...s, k - 1, k, k + 1].filter((i) => i >= 0 && i < works.length)))
  }

  // The large copies, fetched as their paintings are loaded.
  useEffect(() => {
    for (const k of loaded) {
      if (sharp.has(k)) continue
      const hi = new Image()
      hi.onload = () => setSharp((s) => new Set([...s, k]))
      hi.src = paintingSrc(works[k])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded])

  useEffect(() => {
    if (painter) document.title = `${painter.name[lang]} · Five · The Neighbor`
    return () => { document.title = 'The Neighbor' }
  }, [painter, lang])

  // The wheel moves one painting at a time, with a pause so a trackpad flick
  // doesn't skip several; over a side column taller than the window, it
  // scrolls the column instead. The arrow keys and a vertical swipe too.
  // None of them while a painting is open full screen.
  useEffect(() => {
    const open = () => document.body.classList.contains('lb-open')
    let built = 0
    let lock = 0
    const wheel = (e) => {
      if (open()) return
      const side = e.target.closest?.('.five-side')
      if (side && side.scrollHeight > side.clientHeight + 1) return
      e.preventDefault()
      if (performance.now() < lock) return
      built += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (Math.abs(built) > 40) {
        go(at.current + Math.sign(built))
        built = 0
        lock = performance.now() + 650
      }
    }
    const key = (e) => {
      if (open()) return
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') go(at.current + 1)
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') go(at.current - 1)
    }
    let startY = null
    const touchStart = (e) => { startY = e.touches[0].clientY }
    const touchEnd = (e) => {
      if (startY === null || open()) return
      const d = startY - e.changedTouches[0].clientY
      if (Math.abs(d) > 40) go(at.current + Math.sign(d))
      startY = null
    }
    addEventListener('wheel', wheel, { passive: false })
    addEventListener('keydown', key)
    addEventListener('touchstart', touchStart, { passive: true })
    addEventListener('touchend', touchEnd)
    return () => {
      removeEventListener('wheel', wheel)
      removeEventListener('keydown', key)
      removeEventListener('touchstart', touchStart)
      removeEventListener('touchend', touchEnd)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [works])

  if (!painter) return <Navigate to={`/${lang}/five`} replace />

  const name = painter.name[lang] ?? painter.name.en
  const toFull = (k) => ({
    src: paintingSrc(works[k]),
    small: paintingSmall(works[k]),
    ratio: works[k].ratio,
    title: works[k].title[lang],
    caption: `${name}, ${works[k].year} · ${cm(works[k].cm[0], lang)} × ${cm(works[k].cm[1], lang)} cm`,
  })

  return (
    <main className="five-painter">
      <aside className="five-side">
        <Link to={`/${lang}/five`} className="five-back five-rise" aria-label={t.back}>
          <Arrow />
        </Link>
        <div className="five-card">
          <p className="article-category five-rise">{t.fiveCategory}</p>
          <h1 className="five-name five-rise">{name}</h1>
          <p className="five-bio five-rise five-rise--late">{painter.bio[lang] ?? painter.bio.en}</p>
        </div>
        <ol className="five-list five-rise five-rise--late">
          {works.map((p, k) => (
            <li key={p.file}>
              <button type="button" aria-current={k === current || undefined} aria-label={p.title[lang]} onClick={() => go(k)}>
                <span className="five-num">{k + 1}</span>
                <span className="five-title">{p.title[lang]}</span>
              </button>
            </li>
          ))}
        </ol>
      </aside>
      <div className="five-stage five-rise five-rise--late">
        {works.map((p, k) => (
          <figure key={p.file} className={k === current ? 'five-on' : undefined}>
            <div className="five-hang">
              {loaded.has(k) && (
                <img
                  src={sharp.has(k) ? paintingSrc(p) : paintingSmall(p)}
                  alt={p.title[lang]}
                  style={{ aspectRatio: p.ratio }}
                  draggable="false"
                  onClick={(e) => openLightbox(e.currentTarget, k, toFull, works.length)}
                />
              )}
              <div className="five-label">
                <span className="five-label-painter">{name}</span>
                <span className="five-label-life">{painter.born} – {painter.died}</span>
                <span><i>{p.title[lang]}</i>, {p.year}</span>
                <span>{p.medium[lang]}, {cm(p.cm[0], lang)} × {cm(p.cm[1], lang)} cm</span>
                <span className="five-label-place">{p.place[lang]}</span>
              </div>
            </div>
          </figure>
        ))}
      </div>
    </main>
  )
}
