import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Rule from './Rule'
import Arrow from './Arrow'
import './NavOptionsPage.css'

// TEMPORARY: a comparison page of desktop navigations, /:lang/nav-options,
// for when there are more rubriques than the header can hold. Each option
// is a mock-up of the page at a desktop width, scaled down to fit, labelled
// by a letter. Delete this file, its CSS and its route once one is chosen
// (and only when asked).

const REAL = [
  { name: 'Essays & Critiques', sub: 'Books, Film, Music, Crossroads', group: 0 },
  { name: 'Prose & Poetry', sub: 'Short Stories, Prose, Poems', group: 0 },
  { name: 'Portraits', sub: 'Artists, Friends', group: 1 },
  { name: 'Five', sub: 'Five paintings, one painter', group: 1 },
]
// Made-up rubriques, only to see how each option takes more.
const MORE = [
  { name: 'Letters', sub: 'Correspondence', group: 0 },
  { name: 'Cinema', sub: 'Films, Directors', group: 1 },
  { name: 'Archives', sub: 'From the old issues', group: 0 },
  { name: 'Travels', sub: 'Places, Walks', group: 1 },
]
const GROUPS = ['Writing', 'Images']

function Wordmark({ size = 30 }) {
  return <span className="navopt-wordmark" style={{ fontSize: size }}>The Neighbor</span>
}

function Link({ children, active, onClick }) {
  return (
    <button type="button" className={`section-link${active ? ' section-link--active' : ''}`} onClick={onClick}>
      {children}
    </button>
  )
}

function Chevron({ open }) {
  return (
    <span className={`navopt-chevron${open ? ' navopt-chevron--open' : ''}`}>
      <Arrow />
    </span>
  )
}

function Lang() {
  return <span className="section-link">FR</span>
}

// The page under the header: a title and a row of card shapes.
function Page({ title = 'Five' }) {
  return (
    <div className="navopt-page">
      <div className="navopt-title">{title}</div>
      <div className="navopt-cards">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="navopt-card">
            <span />
            <span />
            <span />
          </div>
        ))}
      </div>
    </div>
  )
}

// A desktop page `width` wide, scaled down to the column's width.
function Screen({ width, children }) {
  const ref = useRef(null)
  const [scale, setScale] = useState(1)
  useLayoutEffect(() => {
    const el = ref.current
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / width)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [width])
  const height = 560
  return (
    <div ref={ref} className="navopt-frame" style={{ height: height * scale }}>
      <div className="navopt-screen" style={{ width, height, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
}

// Closes a menu on a click elsewhere in its screen.
function useOutside(open, close) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) close()
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open, close])
  return ref
}

// A: one "Rubriques" link; a panel drops under the line with the app's
// numbered list, in columns.
function OptionA({ list }) {
  const [open, setOpen] = useState(false)
  const ref = useOutside(open, () => setOpen(false))
  return (
    <div ref={ref} className="navopt-relative">
      <div className="navopt-row">
        <div className="navopt-side">
          <Link active={open} onClick={() => setOpen(!open)}>
            Rubriques <Chevron open={open} />
          </Link>
        </div>
        <Wordmark />
        <div className="navopt-side navopt-side--end">
          <Link>Top Stories</Link>
          <Link>Manifesto</Link>
          <Lang />
        </div>
      </div>
      <Rule className="navopt-rule" />
      <div className={`navopt-panel${open ? ' navopt-panel--open' : ''}`}>
        <div className="navopt-panel-grid">
          {list.map((r, i) => (
            <button type="button" key={r.name} className="navopt-entry" onClick={() => setOpen(false)}>
              <span className="navopt-entry-name">{i + 1}. {r.name}</span>
              <span className="navopt-entry-sub">{r.sub}</span>
              <Rule className="navopt-entry-rule" />
            </button>
          ))}
        </div>
        <Rule className="navopt-rule" />
      </div>
      <Page />
    </div>
  )
}

// B: the wordmark's row keeps A La Une and the Manifesto; the rubriques get
// a row of their own under it, which scrolls sideways once it is full, as
// the phone's switch does.
function OptionB({ list }) {
  const row = useRef(null)
  const [overflow, setOverflow] = useState(false)
  const [atEnd, setAtEnd] = useState(false)
  useLayoutEffect(() => {
    const el = row.current
    const check = () => {
      setOverflow(el.scrollWidth > el.clientWidth + 1)
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2)
    }
    check()
    el.addEventListener('scroll', check)
    return () => el.removeEventListener('scroll', check)
  }, [list])
  const scroll = () => row.current.scrollBy({ left: atEnd ? -9999 : 300, behavior: 'smooth' })
  return (
    <div>
      <div className="navopt-row">
        <div className="navopt-side">
          <Link>Top Stories</Link>
          <Link>Manifesto</Link>
        </div>
        <Wordmark />
        <div className="navopt-side navopt-side--end">
          <Lang />
        </div>
      </div>
      <Rule className="navopt-rule" />
      <div className="navopt-band-wrap">
        <div ref={row} className={`navopt-band${overflow ? ' navopt-band--fade' : ''}${atEnd ? ' navopt-band--end' : ''}`}>
          {list.map((r, i) => (
            <Link key={r.name} active={i === 3}>{r.name}</Link>
          ))}
        </div>
        {overflow && (
          <button type="button" className={`navopt-band-arrow${atEnd ? ' navopt-band-arrow--back' : ''}`} onClick={scroll}>
            <Arrow />
          </button>
        )}
      </div>
      <Rule className="navopt-rule" />
      <Page />
    </div>
  )
}

// C: the rubriques gathered under two words, each opening a short list.
function OptionC({ list }) {
  const [open, setOpen] = useState(null)
  const ref = useOutside(open !== null, () => setOpen(null))
  return (
    <div className="navopt-relative">
      <div className="navopt-row">
        <div ref={ref} className="navopt-side">
          {GROUPS.map((g, gi) => (
            <div key={g} className="navopt-group">
              <Link active={open === gi} onClick={() => setOpen(open === gi ? null : gi)}>
                {g} <Chevron open={open === gi} />
              </Link>
              {open === gi && (
                <div className="navopt-drop">
                  {list.filter((r) => r.group === gi).map((r) => (
                    <button type="button" key={r.name} className="navopt-drop-item" onClick={() => setOpen(null)}>
                      {r.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <Wordmark />
        <div className="navopt-side navopt-side--end">
          <Link>Top Stories</Link>
          <Link>Manifesto</Link>
          <Lang />
        </div>
      </div>
      <Rule className="navopt-rule" />
      <Page />
    </div>
  )
}

// D: "Index" opens the whole screen as a table of contents, large.
function OptionD({ list }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="navopt-relative navopt-fill">
      <div className="navopt-row">
        <div className="navopt-side">
          <Link active={open} onClick={() => setOpen(!open)}>{open ? 'Close' : 'Index'}</Link>
        </div>
        <Wordmark />
        <div className="navopt-side navopt-side--end">
          <Link>Top Stories</Link>
          <Link>Manifesto</Link>
          <Lang />
        </div>
      </div>
      <Rule className="navopt-rule" />
      {open ? (
        <div className="navopt-index">
          {list.map((r, i) => (
            <button type="button" key={r.name} className="navopt-index-item" onClick={() => setOpen(false)}>
              <span className="navopt-index-num">{i + 1}</span>
              <span className="navopt-index-name">{r.name}</span>
              <span className="navopt-entry-sub">{r.sub}</span>
            </button>
          ))}
        </div>
      ) : (
        <Page />
      )}
    </div>
  )
}

// E: a newspaper's masthead: a larger wordmark alone, then every page in
// one centred band of small capitals between dots, which wraps to a second
// line when it must.
function OptionE({ list }) {
  const items = ['Top Stories', 'Manifesto', ...list.map((r) => r.name)]
  return (
    <div>
      <div className="navopt-row navopt-row--tall">
        <div className="navopt-side" />
        <Wordmark size={44} />
        <div className="navopt-side navopt-side--end">
          <Lang />
        </div>
      </div>
      <Rule className="navopt-rule" />
      <div className="navopt-dots">
        {items.map((name, i) => (
          <span key={name} className="navopt-dots-item">
            {i > 0 && <span className="navopt-dot">·</span>}
            <Link active={i === 5}>{name}</Link>
          </span>
        ))}
      </div>
      <Rule className="navopt-rule" />
      <Page />
    </div>
  )
}

// F: the header keeps A La Une and the Manifesto; the rubriques stand in a
// numbered list in the page's left margin, staying put as the page scrolls.
function OptionF({ list }) {
  return (
    <div>
      <div className="navopt-row">
        <div className="navopt-side">
          <Link>Top Stories</Link>
          <Link>Manifesto</Link>
        </div>
        <Wordmark />
        <div className="navopt-side navopt-side--end">
          <Lang />
        </div>
      </div>
      <Rule className="navopt-rule" />
      <div className="navopt-margin">
        <nav className="navopt-margin-list">
          {list.map((r, i) => (
            <button type="button" key={r.name} className={`navopt-margin-item${i === 3 ? ' navopt-margin-item--active' : ''}`}>
              <span className="navopt-margin-num">{i + 1}.</span> {r.name}
            </button>
          ))}
        </nav>
        <Page />
      </div>
    </div>
  )
}

const OPTIONS = { A: OptionA, B: OptionB, C: OptionC, D: OptionD, E: OptionE, F: OptionF }

export default function NavOptionsPage() {
  const [count, setCount] = useState(4)
  const [width, setWidth] = useState(1440)
  const list = [...REAL, ...MORE].slice(0, count)
  return (
    <div className="navopt">
      <div className="navopt-controls">
        <span className="navopt-control">
          {[4, 6, 8].map((n) => (
            <Link key={n} active={count === n} onClick={() => setCount(n)}>{n} rubriques</Link>
          ))}
        </span>
        <span className="navopt-control">
          {[1440, 1100].map((w) => (
            <Link key={w} active={width === w} onClick={() => setWidth(w)}>{w}px</Link>
          ))}
        </span>
      </div>
      {Object.entries(OPTIONS).map(([letter, Option]) => (
        <section key={letter} className="navopt-option">
          <div className="navopt-letter">{letter}</div>
          <Screen width={width}>
            <Option list={list} />
          </Screen>
        </section>
      ))}
    </div>
  )
}
