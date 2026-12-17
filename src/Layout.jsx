import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, Link, Navigate, Routes, Route, useParams, useNavigate, useLocation } from 'react-router-dom'
import { i18n } from './i18n'
import { ABOUT_OPEN, ACCOUNTS_OPEN, FIVE_OPEN, GAMES_OPEN, LEGACY_SECTIONS, NEIGHBORHOOD_OPEN, THEME_OPEN } from './sections'
import './Layout.css'
import SectionPage from './SectionPage'
import ArticlePage from './ArticlePage'
import LatestPage from './LatestPage'
import AboutPage from './AboutPage'
import ManifestoPage from './ManifestoPage'
import PrivacyPage from './PrivacyPage'
import NeighboursPage from './NeighboursPage'
import FivePage from './FivePage'
import FivePainterPage from './FivePainterPage'
import NavOptionsPage from './NavOptionsPage' // TEMPORARY: the nav comparison
import AccountOptionsPage from './AccountOptionsPage' // TEMPORARY: the account comparison
import AccountIconsPage from './AccountIconsPage' // TEMPORARY: the account icon proposals
import PanelOptionsPage from './PanelOptionsPage' // TEMPORARY: the account panel's outline and height
import CommentOptionsPage from './CommentOptionsPage' // TEMPORARY: designs for the comments
import CountOptionsPage from './CountOptionsPage' // TEMPORARY: where an article shows its comment count
import NewsletterOptionsPage from './NewsletterOptionsPage' // TEMPORARY: the newsletter box ticked
import ProfileOptionsPage from './ProfileOptionsPage' // TEMPORARY: a signed-in neighbour's account
import SignedInOptionsPage from './SignedInOptionsPage' // TEMPORARY: the panel signed in, wide screens
import SignedInPhoneOptionsPage from './SignedInPhoneOptionsPage' // TEMPORARY: the panel signed in, phones
import NeighboursOptionsPage from './NeighboursOptionsPage' // TEMPORARY: the neighbours together
import NeighbourhoodOptionsPage from './NeighbourhoodOptionsPage' // TEMPORARY: the Voisinage page's set-ups
import NeighbourhoodIdeasPage from './NeighbourhoodIdeasPage' // TEMPORARY: what the Voisinage could hold
import VillageOptionsPage from './VillageOptionsPage' // TEMPORARY: the neighbours in a village
import GamesPage, { Playlist } from './GamesPage'
import { pause as pausePlaylist } from './playlist'
import GamePage from './GamePage'
import Footer from './Footer'
import Rule from './Rule'
import RubriqueSwitch from './RubriqueSwitch'
import PhoneMenu, { PhoneMenuButton } from './PhoneMenu'
import ThemeToggle from './ThemeToggle'
import languageIcon from './languageIcons'
import Arrow from './Arrow'
import AccountDrawer from './AccountDrawer'
import AccountPanel, { PersonIcon } from './AccountPanel'
import { useAccount } from './account'

// The wide header's navigation, from 750px. 'split' (the first): the
// rubriques left of the wordmark and the rest right of it from 1400px, all
// in one row under it below. 'band' (B on /:lang/nav-options): the
// Manifesto left of the wordmark, the language right of it, and A La Une
// and the rubriques in a row of their own under the line, in the phone
// switch's order, which scrolls sideways once they no longer fit, as that
// switch does. (A La Une stood left of the wordmark at first.)
const HEADER_NAV = 'band'
const BAND = HEADER_NAV === 'band'

// A La Une / Latest, first in the nav: the home page.
const latest = (t) => ({ label: t.latest, value: '', home: true })

// The nav: A La Une, the three rubriques, then The Neighborhood and About
// once they open.
// Manifesto comes right after A La Une. It is not under the phone's
// Rubriques switch (RubriqueSwitch.jsx), which lists its own.
function navSections(t) {
  return [
    latest(t),
    { label: t.manifesto, value: 'manifesto' },
    ...(GAMES_OPEN ? [{ label: t.games, value: 'games' }] : []),
    ...t.sections,
    ...(NEIGHBORHOOD_OPEN ? [{ label: t.neighborhood, value: 'neighbors' }] : []),
    ...(ABOUT_OPEN ? [{ label: t.about, value: 'about' }] : []),
  ]
}

// The wide header's links, split either side of the wordmark: the three
// rubriques to the left, A La Une and the rest to the right, before the
// language (wideLinks).

function HeaderLinks({ items, lang, className }) {
  return (
    <nav className={className}>
      {items.map(({ label, value, home }) => (
        <NavLink
          key={label}
          to={home ? `/${lang}` : `/${lang}/${value}`}
          end={home}
          className={({ isActive }) => `section-link${isActive ? ' section-link--active' : ''}`}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

const wideLinks = (t) => {
  const rest = navSections(t).filter((item) => !t.sections.includes(item))
  return BAND ? { left: rest.filter((item) => !item.home), right: [] } : { left: t.sections, right: rest }
}

// 'band': the rubriques' own row, centred. When they overflow it, the row
// scrolls sideways, fading out towards a drawn chevron that moves it on, and
// back, turned round, at the end, where the fade moves to the start.
function RubriqueBand({ items, lang }) {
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
    const observer = new ResizeObserver(check)
    observer.observe(el)
    el.addEventListener('scroll', check, { passive: true })
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', check)
    }
  }, [items])
  const move = () => row.current.scrollBy({ left: atEnd ? -row.current.scrollWidth : row.current.clientWidth * 0.6, behavior: 'smooth' })
  return (
    <div className="band">
      <nav
        ref={row}
        className={`sections-nav${overflow ? ' band--fade' : ''}${overflow && atEnd ? ' band--end' : ''}`}
      >
        {items.map(({ label, value, home }) => (
          <NavLink
            key={label}
            to={home ? `/${lang}` : `/${lang}/${value}`}
            end={home}
            className={({ isActive }) => `section-link${isActive ? ' section-link--active' : ''}`}
          >
            {label}
          </NavLink>
        ))}
      </nav>
      {overflow && (
        <button type="button" className={`band-arrow${atEnd ? ' band-arrow--back' : ''}`} onClick={move} aria-hidden="true" tabIndex={-1}>
          <Arrow />
        </button>
      )}
    </div>
  )
}

// What the account link opens. 'dropdown' (A on /:lang/account-options):
// a small framed panel under the link (AccountPanel.jsx). 'drawer' (C): a
// panel from the right, the window's height, with more to say
// (AccountDrawer.jsx). C was built first, then A chosen.
const ACCOUNT_PANEL = 'dropdown'
const DROPDOWN = ACCOUNT_PANEL === 'dropdown'

// The account link, left of the language: "Account" ("Compte"), or the
// neighbour's first name once signed in ("Sign in" came first). A click
// opens the account panel and a second closes it; it is red while open.
// (Opening on hover was tried and turned down: a click is simpler.) Nothing
// until the saved session has been read, so it doesn't change under the
// reader's eyes.
const ACCOUNT_WORDS = { fr: { signedOut: 'Compte', account: 'Mon compte' }, en: { signedOut: 'Account', account: 'My account' } }

function AccountLink({ lang, open, onOpen, ref }) {
  const { ready, member } = useAccount()
  if (!ready) return null
  const words = ACCOUNT_WORDS[lang] ?? ACCOUNT_WORDS.en
  const label = member ? member.firstName ?? words.account : words.signedOut
  return (
    <button
      ref={ref}
      type="button"
      className={`section-link account-link${open ? ' section-link--active' : ''}`}
      onClick={onOpen}
      aria-expanded={open}
    >
      {DROPDOWN && <PersonIcon />}
      {label}
    </button>
  )
}

// An old section URL (/en/the-arts/…) sends the reader to its rubrique,
// keeping the article slug if there is one.
function LegacySection({ to }) {
  const { lang, '*': rest } = useParams()
  return <Navigate to={`/${lang}/${to}${rest ? `/${rest}` : ''}`} replace />
}

export default function Layout() {
  const { lang } = useParams()
  const navigate = useNavigate()
  const t = i18n[lang] ?? i18n.en

  const other = i18n[t.switchTo]
  const [accountOpen, setAccountOpen] = useState(false)
  // Phones: the menu (PhoneMenu.jsx).
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const closeAccount = useCallback(() => setAccountOpen(false), [])
  // "Sign in to comment" under an article opens the panel (commentsData.js).
  useEffect(() => {
    const open = () => setAccountOpen(true)
    window.addEventListener('neighbor:open-account', open)
    return () => window.removeEventListener('neighbor:open-account', open)
  }, [])
  const accountLink = useRef(null)
  const { pathname } = useLocation()
  // The Games page and the games' own, where the playlist is; leaving them
  // stops it.
  const gamesPage = GAMES_OPEN && /^\/(fr|en)\/games(\/|$)/.test(pathname)
  useEffect(() => {
    if (!gamesPage) pausePlaylist()
  }, [gamesPage])
  // Latest and the three rubriques: the pages under the phone's Rubriques
  // switch.
  const listPage = [`/${lang}`, `/${lang}/essays-critiques`, `/${lang}/prose-poetry`, `/${lang}/portraits`, `/${lang}/five`].includes(pathname.replace(/\/$/, ''))
  // The other language opens on the same page (the URLs are the same in
  // both but for the language), except an article, which opens its
  // rubrique: the translation has another slug, if there is one. As in the
  // app (mobile/src/Masthead.js). It opened the home page at first.
  const switchLanguage = () => {
    // Remembered for a year: the bare address (middleware.js, App.jsx) opens
    // in this language rather than the one picked by location.
    document.cookie = `lang=${t.switchTo}; path=/; max-age=31536000; samesite=lax`
    // /:lang/:page or /:lang/:rubrique/:slug: only the first is kept, but
    // for a Five painter, whose address is the same in both languages.
    const [, page, rest] = pathname.split('/').filter(Boolean)
    if (page === 'five' && rest) return navigate(`/${t.switchTo}/five/${rest}`)
    navigate(page ? `/${t.switchTo}/${page}` : `/${t.switchTo}`)
  }

  return (
    <div className={`page${BAND ? ' page--band' : ''}`}>
      <header className={`header${BAND ? ' header--band' : ''}`}>
        <div className="header-top">
          {/* Below 1400px: the light / dark switch in the first column, left
              empty since the menu went. */}
          {THEME_OPEN && <ThemeToggle t={t} className="theme-toggle--start" />}
          <HeaderLinks items={wideLinks(t).left} lang={lang} className="header-links header-links--left" />
          <Link to={`/${lang}`} className="site-title">
            The Neighbor
          </Link>
          <div className="header-meta">
            {/* Nothing here with 'band': an empty nav would set the row's
                baseline and drop the language below the links. */}
            {wideLinks(t).right.length > 0 && <HeaderLinks items={wideLinks(t).right} lang={lang} className="header-links" />}
            {ACCOUNTS_OPEN && (
              <AccountLink
                ref={accountLink}
                lang={lang}
                open={accountOpen}
                onOpen={() => setAccountOpen(DROPDOWN ? !accountOpen : true)}
              />
            )}
            {/* The language: two drawn speech bubbles and the other
                language's code (EN on a French page, FR on an English one),
                the bubbles alone not saying what they do; a click opens the
                page in the other language. It took the place of Framer's
                selector, the app's "FR EN" (phones) and "FR / EN" (from
                1400px). */}
            <button type="button" className="lang-icon" aria-label={other.language} title={other.language} onClick={switchLanguage}>
              <svg width={languageIcon.width} height={languageIcon.height} viewBox={languageIcon.viewBox} fill="none" aria-hidden="true">
                <path
                  d={languageIcon.d}
                  stroke="currentColor"
                  strokeWidth={languageIcon.strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="lang-code" aria-hidden="true">{t.switchTo.toUpperCase()}</span>
            </button>
            {/* From 1400px: the switch after the language, at the row's end. */}
            {THEME_OPEN && <ThemeToggle t={t} className="theme-toggle--end" />}
          </div>
        </div>
        {/* 750–1399: the hand-drawn line under the wordmark's row, and
            another under the nav, edge to edge. */}
        <Rule className="header-rule-mid" />
        {BAND ? (
          <RubriqueBand items={[latest(t), ...t.sections]} lang={lang} />
        ) : (
        <nav className="sections-nav">
          {navSections(t).map(({ label, value, home }) =>
            value || home ? (
              <NavLink
                key={label}
                to={home ? `/${lang}` : `/${lang}/${value}`}
                end={home}
                className={({ isActive }) =>
                  `section-link${isActive ? ' section-link--active' : ''}`
                }
              >
                {label}
              </NavLink>
            ) : (
              <span key={label} className="section-link section-link--disabled">
                {label}
              </span>
            )
          )}
        </nav>
        )}
        <Rule className="header-rule-mid" />
        {/* Wide screens: the hand-drawn line under the one-row header. */}
        <Rule className="header-rule" />
        {/* Phones: the app's masthead line, edge to edge. */}
        <Rule className="header-rule-phone" drawn />
        {/* Phones: the app's Rubriques switch, over the three lists. Keyed by
            the language, so switching it plays the switch's entrance again. */}
        {listPage && <RubriqueSwitch key={lang} lang={lang} t={t} />}
        {/* Phones: the menu's drawn symbol, at the header's left. */}
        <PhoneMenuButton open={menuOpen} onToggle={() => setMenuOpen((o) => !o)} t={t} />
        {/* A hangs from the header's foot, so it is inside it. */}
        {ACCOUNTS_OPEN && DROPDOWN && (
          <AccountPanel
            open={accountOpen}
            onClose={closeAccount}
            lang={lang}
            anchor={accountLink}
          />
        )}
      </header>
      <PhoneMenu
        open={menuOpen}
        onClose={closeMenu}
        lang={lang}
        t={t}
        account={ACCOUNTS_OPEN}
        accountLabel={lang === 'fr' ? 'Compte' : 'Account'}
        // The account opens over the menu, which stays open under it.
        onAccount={() => setAccountOpen(true)}
      />
      {ACCOUNTS_OPEN && !DROPDOWN && <AccountDrawer open={accountOpen} onClose={closeAccount} lang={lang} />}

      {/* The playlist, on the Games page and the games' own: outside the
          pages, so that it stays in its place, and on, from one to the
          other, rather than going and coming back with each. Level with
          the Games page's title (GamesPage.css). */}
      {gamesPage && (
        <div className="main games-pl-anchor">
          <Playlist className="go-pl-side" page={pathname} />
        </div>
      )}

      <Routes>
        <Route index element={<LatestPage key={useLocation().pathname} />} />
        <Route path="about" element={ABOUT_OPEN ? <AboutPage /> : <Navigate to={`/${lang}`} replace />} />
        <Route path="manifesto" element={<ManifestoPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        {/* TEMPORARY: the comparison of desktop navigations. */}
        <Route path="nav-options" element={<NavOptionsPage />} />
        {/* TEMPORARY: the comparison of account designs. */}
        <Route path="account-options" element={<AccountOptionsPage />} />
        {/* TEMPORARY: the account icon proposals. */}
        <Route path="account-icons" element={<AccountIconsPage />} />
        {/* TEMPORARY: the account panel's outline and height. */}
        <Route path="panel-options" element={<PanelOptionsPage />} />
        {/* TEMPORARY: designs for the comments. */}
        <Route path="comment-options" element={<CommentOptionsPage />} />
        {/* TEMPORARY: where an article shows its comment count. */}
        <Route path="count-options" element={<CountOptionsPage />} />
        <Route path="newsletter-options" element={<NewsletterOptionsPage />} />
        <Route path="profile-options" element={<ProfileOptionsPage />} />
        <Route path="signed-in-options" element={<SignedInOptionsPage />} />
        <Route path="signed-in-phone-options" element={<SignedInPhoneOptionsPage />} />
        <Route path="neighbours-options" element={<NeighboursOptionsPage />} />
        <Route path="neighborhood-options" element={<NeighbourhoodOptionsPage />} />
        <Route path="neighborhood-ideas" element={<NeighbourhoodIdeasPage />} />
        <Route path="village-options" element={<VillageOptionsPage />} />
        <Route path="games/vers" element={GAMES_OPEN ? <GamePage key="vers" game="vers" /> : <Navigate to={`/${lang}`} replace />} />
        <Route path="games/prose" element={GAMES_OPEN ? <GamePage key="prose" game="prose" /> : <Navigate to={`/${lang}`} replace />} />
        <Route path="games" element={GAMES_OPEN ? <GamesPage /> : <Navigate to={`/${lang}`} replace />} />
        <Route path="five" element={FIVE_OPEN ? <FivePage /> : <Navigate to={`/${lang}`} replace />} />
        <Route
          path="five/:painter"
          element={FIVE_OPEN ? <FivePainterPage key={pathname} /> : <Navigate to={`/${lang}`} replace />}
        />
        <Route
          path="neighbors"
          element={NEIGHBORHOOD_OPEN ? <NeighboursPage /> : <Navigate to={`/${lang}`} replace />}
        />
        {/* Its first address. */}
        <Route path="neighborhood" element={<Navigate to={`/${lang}/${NEIGHBORHOOD_OPEN ? 'neighbors' : ''}`} replace />} />
        {Object.entries(LEGACY_SECTIONS).map(([from, to]) => (
          <Route key={from} path={`${from}/*`} element={<LegacySection to={to} />} />
        ))}
        <Route path=":section/:slug" element={<ArticlePage key={useLocation().pathname} />} />
        <Route path=":section" element={<SectionPage key={useLocation().pathname} />} />
      </Routes>
      {/* No footer under a painter's page, which fills the window, nor
          under the Manifesto, which ends on its note. */}
      {!/\/five\/[^/]+\/?$/.test(pathname) && !/\/manifesto\/?$/.test(pathname) && <Footer lang={lang} />}
    </div>
  )
}
