import { Fragment, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { i18n } from './i18n'
import Rule from './Rule'
import { ACCOUNTS_OPEN } from './sections'
import { openAccount } from './commentsData'
import './Footer.css'

const APP_STORE = 'https://apps.apple.com/app/id6832768670'

// Word joiners either side of a hyphen, so a line never breaks there
// ("Écrivez-/nous", "peut-/être" on phones).
const keepHyphens = (text) => text.replace(/-/g, '⁠-⁠')

// Two balanced lines, never three: the text is measured on one line, and its
// box set to a little over half that, where text-wrap: balance evens the two
// lines out. Measured again once the fonts have loaded.
function useTwoLines(deps) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    let live = true
    const fit = () => {
      if (!live) return
      el.style.maxWidth = 'none'
      el.style.width = 'max-content'
      const one = el.getBoundingClientRect().width
      el.style.width = ''
      // Half, and wider until it fits in two: words that can't be broken
      // (the address) may leave no break near the middle.
      const line = parseFloat(getComputedStyle(el).lineHeight)
      for (let w = Math.ceil(one / 2) + 24; w < one + 10; w += 8) {
        el.style.maxWidth = `${w}px`
        if (el.getBoundingClientRect().height < line * 2.5) break
      }
    }
    fit()
    document.fonts?.ready.then(fit)
    // In development, a CSS change (a size) arrives without remounting, and
    // the old measure gave one or three lines: measure again after it.
    const hot = import.meta.hot
    hot?.on('vite:afterUpdate', fit)
    return () => {
      live = false
      hot?.off?.('vite:afterUpdate', fit)
    }
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
  return ref
}

// A drawn line across the page's width, then one row of three: on the left the invitation to send a piece, with the
// paper's address; in the middle the links (the rubriques, the Manifesto,
// Games, the App Store, the account panel) in the nav's capitals; on the right
// Beckett's line from Fin de partie / Endgame, in the invitation's type.
// Both side texts take two balanced lines (useTwoLines). The year under them, centred, in small faint capitals.
// Narrower, the links go on top of the other two (below 1200px), then all
// is one centred column (below 900px). (Before it, the same pieces centred
// under a drawn line and « À bientôt, voisin. », Beckett small in the
// corner.)
export default function Footer({ lang }) {
  const t = i18n[lang] ?? i18n.en
  const f = t.footer
  const writeRef = useTwoLines([lang])
  const quoteRef = useTwoLines([lang])
  const section = (value) => {
    const s = t.sections.find((s) => s.value === value)
    return s && { label: s.label, to: `/${lang}/${s.value}` }
  }
  // In this order, so that on phones the two columns read Essays & Critiques,
  // Prose & Poetry, Manifesto, Games / Five, Portraits, App Store, Account.
  const links = [
    section('essays-critiques'),
    section('prose-poetry'),
    { label: t.manifesto, to: `/${lang}/manifesto` },
    // Games: no page yet (GamesOptionsPage.jsx is still being settled), so
    // the link goes nowhere. Once the page is validated, give it its address.
    { label: f.games, to: null },
    section('five'), // only while FIVE_OPEN
    section('portraits'),
    { label: f.appStore, href: APP_STORE },
    // The account panel, as the header's Account link opens it (Layout.jsx),
    // while accounts are open.
    ACCOUNTS_OPEN && { label: f.account, onClick: openAccount },
  ].filter(Boolean)
  // On phones, the links in two columns: as many rows as the longer one.
  const rows = Math.ceil(links.length / 2)
  return (
    <footer className="site-footer">
      <Rule className="footer-rule" />
      <p className="footer-write" ref={writeRef}>
        {keepHyphens(f.write)} <a href={`mailto:${f.email}`}>{f.email}</a>
      </p>
      <nav className="footer-links" style={{ '--rows': rows }}>
        {links.map((l, i) => {
          const className = i >= rows ? 'footer-link-right' : undefined
          return (
            <Fragment key={l.label}>
              {l.to ? (
                <Link to={l.to} className={className}>
                  {l.label}
                </Link>
              ) : l.onClick ? (
                <a
                  href="#"
                  className={className}
                  onClick={(e) => {
                    e.preventDefault()
                    l.onClick()
                  }}
                >
                  {l.label}
                </a>
              ) : (
                <a href={l.href} className={className}>
                  {l.label}
                </a>
              )}{' '}
            </Fragment>
          )
        })}
      </nav>
      <p className="footer-quote" ref={quoteRef}>
        {keepHyphens(f.quote)} <span className="footer-quote-source">{f.source}</span>
      </p>
      <p className="footer-rights">© {new Date().getFullYear()} The Neighbor</p>
    </footer>
  )
}
