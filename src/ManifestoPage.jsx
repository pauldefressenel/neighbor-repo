import { useParams } from 'react-router-dom'
import manifesto from './manifesto'
import DrawnNumeral from './DrawnNumeral'
import { ArticleHeading } from './ArticlePage'
import { shortDate } from '../shared/dates.js'

// The Manifesto: its title, then its text, with no date, from manifesto.js, in
// two columns on wide screens (the sections before the one marked
// `column: 2`, then the rest), one elsewhere. Each numbered section opens
// on its number as the drop cap ("I.", set like an article's first
// letter); an asterism parts two sections. Under the text, a note says
// where it comes from. Linked from the wide header only, left of A La Une
// (Layout.jsx).
export default function ManifestoPage() {
  const { lang } = useParams()
  const { title, byline, date, intro, quoted, quotes = ['«\u00a0', '\u00a0»'], sections } = manifesto[lang] ?? manifesto.en
  // Each section between quotation marks: « after its number, » at its end
  // (each held to its word by a no-break space), or the language's own.
  const quote = (text, i, last) =>
    quoted ? `${i === 0 ? quotes[0] : ''}${text}${i === last ? quotes[1] : ''}` : text
  const split = sections.findIndex((section) => section.column === 2)
  const columns = split > 0 ? [sections.slice(0, split), sections.slice(split)] : [sections]

  const renderSection = ({ number, balance, paragraphs }, key, asterism) => [
    // An asterism: three of the page title's asterisks, one over two. The
    // second column opens on one too (over III), which parts II from III
    // when the columns stand one under the other.
    asterism && (
      <div key={`${key}-asterism`} className="manifesto-asterism" aria-hidden="true">
        <span>*</span>
        <span>*&nbsp;*</span>
      </div>
    ),
    ...paragraphs.map((line, i) => {
      const text = quote(line, i, paragraphs.length - 1)
      // A line of dialogue ("— Consolez-moi.") sits close under the one
      // before.
      if (i > 0) return <p key={`${key}-${i}`} className={text.startsWith('—') ? 'manifesto-dialogue' : undefined}>{text}</p>
      // A section without a number opens on its first letter.
      const cap = number ?? text.slice(0, 1)
      const rest = number ? text : text.slice(1)
      return (
        <p key={`${key}-${i}`} className={balance ? 'manifesto-opening manifesto-opening--balanced' : 'manifesto-opening'}>
          {/* A section's number drawn with a pen (to try), the Games
              page's I and II; read out as text. */}
          {number ? (
            <>
              <DrawnNumeral n={number} height={78} className="manifesto-numeral" still apart />
              <span className="manifesto-title">{number}</span>
            </>
          ) : (
            <span className="article-drop-cap">{cap}</span>
          )}
          {rest}
        </p>
      )
    }),
  ]

  return (
    <main className="article-page article-page--manifesto" lang={lang}>
      {/* An article's heading set on the left: « ÉDITORIAL » in
          red, the title, the date. (Until 2026-12-17 the text opened the
          page, the title kept for screen readers alone; the title centred
          as the Games page's was tried that day.) */}
      <div className="manifesto-heading">
        <ArticleHeading category={byline} title={title} date={shortDate(date, lang)} />
      </div>
      <div className="article-page-text">
        <div className={columns.length > 1 ? 'manifesto-columns' : undefined}>
          {columns.map((column, c) => (
            // --long-cap: the drop caps are spans, not ::first-letter.
            <div key={c} className="article-page-body article-page-body--long-cap manifesto-column">
              {column.map((section, s) =>
                renderSection(section, `${c}-${s}`, s > 0 || c > 0),
              )}
            </div>
          ))}
        </div>
        {/* Under the text: where it comes from, and that it was rearranged. */}
        {intro && (
          <p className="manifesto-intro">
            {intro.before}<cite>{intro.work}</cite>{intro.after}
          </p>
        )}
      </div>
    </main>
  )
}
