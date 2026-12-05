import { NavLink, Link, Navigate, Routes, Route, useParams, useNavigate, useLocation } from 'react-router-dom'
import { i18n } from './i18n'
import { ABOUT_OPEN, FIVE_OPEN, LEGACY_SECTIONS, NEIGHBORHOOD_OPEN, THEME_OPEN } from './sections'
import './Layout.css'
import SectionPage from './SectionPage'
import ArticlePage from './ArticlePage'
import LatestPage from './LatestPage'
import AboutPage from './AboutPage'
import ManifestoPage from './ManifestoPage'
import PrivacyPage from './PrivacyPage'
import VoisinagePage from './VoisinagePage'
import FivePage from './FivePage'
import FivePainterPage from './FivePainterPage'
import Footer from './Footer'
import Rule from './Rule'
import RubriqueSwitch from './RubriqueSwitch'
import ThemeToggle from './ThemeToggle'
import languageIcon from './languageIcons'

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
    ...t.sections,
    ...(NEIGHBORHOOD_OPEN ? [{ label: t.neighborhood, value: 'neighborhood' }] : []),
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
  const right = navSections(t).filter((item) => !t.sections.includes(item))
  return { left: t.sections, right }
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
  const { pathname } = useLocation()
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
    <div className="page">
      <header className="header">
        <div className="header-top">
          {/* Below 1400px: the light / dark switch in the first column, left
              empty since the menu went. */}
          {THEME_OPEN && <ThemeToggle t={t} className="theme-toggle--start" />}
          <HeaderLinks items={wideLinks(t).left} lang={lang} className="header-links header-links--left" />
          <Link to={`/${lang}`} className="site-title">
            The Neighbor
          </Link>
          <div className="header-meta">
            <HeaderLinks items={wideLinks(t).right} lang={lang} className="header-links" />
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
        <Rule className="header-rule-mid" />
        {/* Wide screens: the hand-drawn line under the one-row header. */}
        <Rule className="header-rule" />
        {/* Phones: the app's masthead line, edge to edge. */}
        <Rule className="header-rule-phone" drawn />
        {/* Phones: the app's Rubriques switch, over the three lists. Keyed by
            the language, so switching it plays the switch's entrance again. */}
        {listPage && <RubriqueSwitch key={lang} lang={lang} t={t} />}
      </header>


      <Routes>
        <Route index element={<LatestPage key={useLocation().pathname} />} />
        <Route path="about" element={ABOUT_OPEN ? <AboutPage /> : <Navigate to={`/${lang}`} replace />} />
        <Route path="manifesto" element={<ManifestoPage />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="five" element={FIVE_OPEN ? <FivePage /> : <Navigate to={`/${lang}`} replace />} />
        <Route
          path="five/:painter"
          element={FIVE_OPEN ? <FivePainterPage key={pathname} /> : <Navigate to={`/${lang}`} replace />}
        />
        <Route
          path="neighborhood"
          element={NEIGHBORHOOD_OPEN ? <VoisinagePage /> : <Navigate to={`/${lang}`} replace />}
        />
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
