import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from './supabase'
import { getArticleBySlug } from './sanity/queries'
import { shortDate } from '../shared/dates.js'
import { ArticleHeading } from './ArticlePage'
import ArticleCard from './ArticleCard'
import DrawnFrame from './DrawnFrame'
import Arrow from './Arrow'
import './ArticlePage.css'
import './CountOptionsPage.css'

// TEMPORARY: where an article shows it has comments, so a reader needn't
// go to its foot to find out, /:lang/count-options. Each letter is the top
// of a real article (Mauvignier, with its real comment count) or its card;
// a click on the count would scroll down to the comments. Delete this file,
// its CSS, its route and ArticleCard's `dateNote` once one is chosen (and
// only when asked).
const SLUG = 'mauvignier-mode-d-emploi'

const OPTIONS = {
  A: 'Beside the date, under the title',
  B: 'A small drawn speech bubble with the number, top right, level with the back arrow',
  C: 'On a line of its own under the date, in red capitals',
  D: 'Top right, level with the category, in small capitals, with an arrow down',
  E: 'On the article’s card in the lists, beside the date (with A, B, C or D on the article)',
}

const WORDS = {
  fr: { comments: (n) => `${n} commentaire${n > 1 ? 's' : ''}` },
  en: { comments: (n) => `${n} comment${n > 1 ? 's' : ''}` },
}

function Top({ article, lang, date, children, corner }) {
  return (
    <div className="article-page cnt-article" lang={lang}>
      <span className="article-page-back">
        <Arrow />
      </span>
      {corner}
      <ArticleHeading category={article.category} byline={article.author ?? ''} title={article.title} date={date} />
      {children}
      <p className="cnt-fade">…</p>
    </div>
  )
}

export default function CountOptionsPage() {
  const { lang } = useParams()
  const w = WORDS[lang] ?? WORDS.en
  const [article, setArticle] = useState(null)
  const [count, setCount] = useState(0)

  useEffect(() => {
    getArticleBySlug(SLUG).then((a) => {
      setArticle(a)
      supabase
        .from('article_comments')
        .select('id', { count: 'exact', head: true })
        .eq('article_id', a._id)
        .then(({ count: n }) => setCount(n ?? 0))
    })
  }, [])

  if (!article) return <div className="cnt" />
  const date = shortDate(article.publishedAt, lang)
  const label = w.comments(count)
  const link = (text, className = 'cnt-link') => <span className={className}>{text}</span>

  const shown = {
    A: <Top article={article} lang={lang} date={<>{date} · {link(label)}</>} />,
    B: (
      <Top
        article={article}
        lang={lang}
        date={date}
        corner={
          <span className="cnt-bubble" aria-label={label}>
            <DrawnFrame seed={2} wobble={0.5} tail={6} tailSize={0.45} className="cnt-bubble-frame" />
            {count}
          </span>
        }
      />
    ),
    C: (
      <Top article={article} lang={lang} date={date}>
        <p className="cnt-line">{label}</p>
      </Top>
    ),
    D: <Top article={article} lang={lang} date={date} corner={<span className="cnt-corner">{label} ↓</span>} />,
    E: (
      <div className="cnt-card">
        <ArticleCard {...article} dateNote={<> · {link(label, 'cnt-card-note')}</>} />
      </div>
    ),
  }

  return (
    <div className="cnt">
      {Object.entries(OPTIONS).map(([letter, note]) => (
        <section key={letter} className="cnt-option">
          <div className="cnt-head">
            <span className="cnt-letter">{letter}</span>
            <span className="cnt-note">{note}</span>
          </div>
          {shown[letter]}
        </section>
      ))}
    </div>
  )
}
