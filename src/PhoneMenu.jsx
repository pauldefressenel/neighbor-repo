import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { GAMES_OPEN } from './sections'
import { MenuDoodles } from './GamesPage'
import './PhoneMenu.css'

// Phones' menu (B of three, 2026-12-14: a menu alone, and the Rubriques
// switch on every page with Manifesto and Games at its end, were turned
// down). The drawn symbol at the header's left (PhoneMenuButton) opens the
// whole screen under the header: A La Une and the rubriques, then Manifesto
// and Games, then the account and the language. The Rubriques switch stays
// over the lists, for going from one to the next.
// The menu's symbol: a newspaper page's layout, a tall block and two small,
// drawn with a pen (from a small script, seeded so they stay put), a drawn
// cross while the menu is open. (Chosen on 2026-12-14 after many: a table of
// contents, lines straight or wavy, a book, rings, four or nine squares.)
const PAGE = ["M3.0 2.3 Q6.0 2.1 9.1 2.2 Q8.6 9.3 8.8 16.6 Q5.8 16.2 2.6 16.4 Q2.6 9.2 2.2 2.3 Q3.2 1.7 4.2 1.7", "M12.6 2.1 Q15.2 2.2 17.3 2.6 Q17.6 5.2 17.4 7.9 Q14.6 8.3 11.7 8.1 Q11.9 5.4 11.9 2.0 Q12.8 1.6 13.8 1.7", "M12.5 10.6 Q15.0 10.3 17.9 10.1 Q17.6 13.1 17.7 16.2 Q14.3 15.9 11.5 16.0 Q11.8 13.3 11.8 10.7 Q12.8 10.5 13.8 10.8"]


// While the menu is open the page's blocks are knocked askew, each its own
// way, turning there and back (D of four on 2026-12-14, with the page
// mirrored, two columns and the small blocks inked in; a cross came first).
export function PhoneMenuButton({ open, onToggle, t }) {
  return (
    <button
      type="button"
      className={`phone-menu-button${open ? ' phone-menu-button--open' : ''}`}
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? t.close ?? 'Fermer' : 'Menu'}
    >
      <svg width={22} height={20.35} viewBox="0 0 20 18.5" fill="none" overflow="visible" aria-hidden="true">
        {PAGE.map((d) => (
          <path key={d} className="pmb-block" d={d} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </svg>
    </button>
  )
}

// Closing, it goes the way it came (PhoneMenu.css), then leaves the page.
const CLOSE_MS = 400
const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The menu's layout: all in the nav's capitals, centred and spaced, the
// rubriques, then Manifesto and Games, then the account and the language,
// each group parted by an asterism (C of seven tried on 2026-12-14: centred
// with subtitles as the app, a numbered index, tiles, a title page, two
// columns, a compact list).
// The account opens the menu, in the links' capitals, above the rubriques
// (A of three for it, 2026-12-14, with the drawn bust or « Devenir voisin »
// in red italic; the language, at the foot at first, is at the header's
// right alone).
export default function PhoneMenu({ open, onClose, lang, t, account, onAccount, accountLabel }) {
  const { pathname } = useLocation()
  const sheetOpen = useRef(false)
  // It stays on the page while it goes (`shown`).
  const [shown, setShown] = useState(open)
  if (open && !shown) setShown(true)
  if (!open && shown && REDUCED()) setShown(false)
  useEffect(() => {
    if (open || !shown) return
    const timer = setTimeout(() => setShown(false), CLOSE_MS)
    return () => clearTimeout(timer)
  }, [open, shown])
  // A page chosen closes it.
  useEffect(() => {
    onClose()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])
  // The page under it stays put.
  useEffect(() => {
    if (!open) return
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = before
    }
  }, [open])
  if (!shown) return null
  const main = [{ label: t.latest, to: `/${lang}`, end: true }, ...t.sections.map((x) => ({ label: x.label, to: `/${lang}/${x.value}` }))]
  const more = [
    ...(GAMES_OPEN ? [{ label: t.games, to: `/${lang}/games` }] : []),
    { label: t.manifesto, to: `/${lang}/manifesto` },
  ]
  // Each name, and each asterism, comes in after the one above, quickly
  // (--i, its rank, counted as they are drawn).
  let rank = 0
  const link = ({ label, to, end }) => (
    <NavLink key={to} to={to} end={end} style={{ '--i': rank++ }} className={({ isActive }) => `phone-menu-link${isActive ? ' phone-menu-link--active' : ''}`}>
      {label}
    </NavLink>
  )
  const asterism = () => (
    <span className="phone-menu-asterism" style={{ '--i': rank++ }} aria-hidden="true">
      <span>*</span>
      <span>*&nbsp;*</span>
    </span>
  )
  return (
    <nav
      className={`phone-menu${open ? '' : ' phone-menu--closing'}`}
      style={{ '--n': (account ? 2 : 0) + main.length + 1 + more.length }}
      // A tap anywhere but on a name closes it, unless the tap only closes
      // the account's sheet over it.
      onPointerDown={() => {
        sheetOpen.current = Boolean(document.querySelector('.account-panel'))
      }}
      onClick={(e) => {
        if (!sheetOpen.current && !e.target.closest('a, button')) onClose()
      }}
    >
      <MenuDoodles />
      {account && (
        <>
          <div className="phone-menu-group">
            <button type="button" className="phone-menu-link phone-menu-account" style={{ '--i': rank++ }} onClick={onAccount}>
              {accountLabel}
            </button>
          </div>
          {asterism()}
        </>
      )}
      <div className="phone-menu-group">{main.map(link)}</div>
      {asterism()}
      <div className="phone-menu-group">{more.map(link)}</div>
    </nav>
  )
}
