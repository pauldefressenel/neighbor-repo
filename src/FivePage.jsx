import { useContext, useLayoutEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { longDate } from '../shared/dates.js'
import { appear } from '../shared/tokens.js'
import { AppearContext, delayLeft } from './appear'
import { PAINTERS } from './five'
import { i18n } from './i18n'
import PageTitle from './PageTitle'
import Rule from './Rule'
import './SectionPage.css'

// Five (five.js): its painters, laid out as Portraits' row (ArticleGrid.jsx,
// SectionPage.css), a column on phones and a row with a drawn line left of
// each card on wider screens, but standing still: no arrows, no sliding, as
// there are only two for now. The cards are Portraits' without the pixel
// figure: the category, the painter, a sentence on them, the author and the
// date, as an article's. Each
// opens the painter's page (FivePainterPage.jsx).
export default function FivePage() {
  const { lang } = useParams()
  const t = i18n[lang] ?? i18n.en
  const [since] = useState(() => performance.now())
  return (
    <AppearContext.Provider value={since}>
      <main className="main">
        <PageTitle intro={<p className="page-intro page-intro--rise">{t.intros.five}</p>}>{t.five}</PageTitle>
        <div className="portrait-strip five-strip">
          <div className="strip-viewport">
            <div className="articles-grid articles-grid--portraits">
              {PAINTERS.map((p, i) => (
                <div key={p.id} className="strip-item">
                  <StripRule since={since} />
                  <PainterCard painter={p} lang={lang} t={t} index={i} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </AppearContext.Provider>
  )
}

// The line in the gap left of a card, rising in with the cards' lines.
function StripRule({ since }) {
  return (
    <Rule
      className="strip-rule column-rule--rise"
      vertical
      style={{ animationDelay: `${delayLeft(since, appear.line.delay)}ms` }}
    />
  )
}

// A painter, set as a portrait's card (ArticleCard.css), rising in with the
// first cards.
function PainterCard({ painter, lang, t, index }) {
  const since = useContext(AppearContext)
  const card = useRef(null)
  useLayoutEffect(() => {
    if (since == null || index >= appear.max) return
    card.current.style.animationDelay = `${delayLeft(since, appear.card.delay)}ms`
    card.current.classList.add('article-card--rise')
  }, [since, index])
  return (
    <Link to={`/${lang}/five/${painter.id}`} className="article-card article-card--portrait five-card" ref={card}>
      <Rule className="card-rule" />
      <p className="article-category">{t.fiveCategory}</p>
      <h2 className="article-title">{painter.name[lang] ?? painter.name.en}</h2>
      <p className="article-description">{painter.excerpt[lang] ?? painter.excerpt.en}</p>
      <p className="article-author">{t.by} {painter.author}</p>
      <p className="article-date">{longDate(painter.publishedAt, lang)}</p>
    </Link>
  )
}
