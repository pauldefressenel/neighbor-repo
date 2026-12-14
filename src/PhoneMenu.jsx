import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import Rule from './Rule'
import { GAMES_OPEN } from './sections'
import './PhoneMenu.css'

// Phones' menu (B of three, 2026-12-14: a menu alone, and the Rubriques
// switch on every page with Manifesto and Games at its end, were turned
// down). The drawn contents at the header's left (PhoneMenuButton) opens the
// whole screen under the header: A La Une and the rubriques, then Manifesto
// and Games, then the account and the language. The Rubriques switch stays
// over the lists, for going from one to the next.
// The menu's symbol: a table of contents, three dots and their lines,
// drawn a little larger than the language's bubbles (20 × 18.5, their line
// 1.5px); a drawn cross while the menu is open. (Chosen on 2026-12-14 from
// pairs of symbols tried in the header: a window and a house, a newspaper
// and a door, three dots and a face, and this with a mailbox or a key; the
// account kept its drawn bust.)
const CONTENTS = ['M7 4.1 C10.5 3.8 14 4.3 17.3 4', 'M7 9.4 C10 9.2 13 9.6 15.5 9.3', 'M7 14.6 C10.5 14.4 14 14.8 17.3 14.5']
const CONTENTS_DOTS = [[3.4, 4.1], [3.4, 9.4], [3.4, 14.6]]
const CROSS = ['M4.5 4.5 C8.2 8.3 11.9 11.8 15.5 15.5', 'M15.5 4.5 C11.8 8.1 8.3 11.9 4.5 15.5']

function Stroke({ d }) {
  return <path d={d} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
}

// The standing line between the menu and the account, barely bowed.
export function HeaderSeparator() {
  return (
    <svg className="phone-header-sep" width="4" height="22" viewBox="0 0 4 18" fill="none" aria-hidden="true">
      <path d="M2 1 C1.8 6 2.25 12 2 17" stroke="currentColor" strokeWidth="1.3" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  )
}

export function PhoneMenuButton({ open, onToggle, t }) {
  return (
    <button type="button" className="phone-menu-button" onClick={onToggle} aria-expanded={open} aria-label={open ? t.close ?? 'Fermer' : 'Menu'}>
      {open ? (
        <svg width={18.5} height={18.5} viewBox="2 2 16 16" fill="none" aria-hidden="true">
          {CROSS.map((d) => <Stroke key={d} d={d} />)}
        </svg>
      ) : (
        <svg width={20} height={18.5} viewBox="0 0 20 18.5" fill="none" aria-hidden="true">
          {CONTENTS.map((d) => <Stroke key={d} d={d} />)}
          {CONTENTS_DOTS.map(([x, y]) => <circle key={y} cx={x} cy={y} r="1.15" fill="currentColor" />)}
        </svg>
      )}
    </button>
  )
}

// Closing, it goes the way it came (PhoneMenu.css), then leaves the page.
const CLOSE_MS = 190
const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function PhoneMenu({ open, onClose, lang, t, account, onAccount, accountLabel, onLanguage, otherLanguage }) {
  const { pathname } = useLocation()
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
  const main = [{ label: t.latest, to: `/${lang}`, end: true }, ...t.sections.map((s) => ({ label: s.label, to: `/${lang}/${s.value}` }))]
  const more = [
    { label: t.manifesto, to: `/${lang}/manifesto` },
    ...(GAMES_OPEN ? [{ label: t.games, to: `/${lang}/games` }] : []),
  ]
  const link = ({ label, to, end }) => (
    <NavLink key={to} to={to} end={end} className={({ isActive }) => `phone-menu-link${isActive ? ' phone-menu-link--active' : ''}`}>
      {label}
    </NavLink>
  )
  return (
    <nav className={`phone-menu${open ? '' : ' phone-menu--closing'}`}>
      <div className="phone-menu-group">{main.map(link)}</div>
      <Rule className="phone-menu-rule" />
      <div className="phone-menu-group phone-menu-group--small">{more.map(link)}</div>
      <Rule className="phone-menu-rule" />
      <div className="phone-menu-foot">
        {account ? (
          <button type="button" onClick={onAccount}>
            {accountLabel}
          </button>
        ) : (
          <span />
        )}
        <button type="button" onClick={onLanguage}>
          {otherLanguage}
        </button>
      </div>
    </nav>
  )
}
