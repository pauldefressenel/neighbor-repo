import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { client } from './sanity/client'
import { rubriqueOf } from './sections'
import { avatarUrl, smallAvatarUrl, supabase } from './supabase'
import { countries } from './countries'
import DrawnFrame from './DrawnFrame'
import './neighbourhood.css'

// The Voisinage page's pieces (NeighboursPage.jsx, A on
// /:lang/neighborhood-ideas): a small drawn window onto the neighbourhood,
// a few neighbours strolling behind its panes, which opens full screen on
// every neighbour in their habitat; the latest arrivals; the conversation
// (the latest comments, with their article, from Sanity); the game of the
// day, a mock until "Qui a écrit ?" is built; where they read from.

// eslint-disable-next-line react-refresh/only-export-components
export const NEIGHBOURHOOD_WORDS = {
  fr: {
    title: 'Le Voisinage',
    open: 'Ouvrir la fenêtre',
    close: 'Fermer',
    arrivals: 'Nouveaux voisins',
    conversation: 'La conversation',
    game: 'Le jeu du jour',
    gameTitle: 'Qui a écrit ?',
    gameNote: 'Une phrase par jour, trois auteurs : tout le monde joue la même, puis on compare.',
    gameQuote: '« Il n’y a ni mauvaises herbes ni mauvais hommes. Il n’y a que de mauvais cultivateurs. »',
    gameChoices: ['Victor Hugo', 'Émile Zola', 'George Sand'],
    soon: 'Bientôt',
    on: 'sur',
    since: (m) => `arrivé en ${m}`,
    count: (n) => `${n} voisins`,
    from: (n) => `Ils lisent depuis ${n} pays`,
    join: 'Devenir voisin',
    week: 'Cette semaine au Voisinage',
    weekLead: (a, c) => `${a} nouveaux voisins, ${c} commentaires.`,
    letters: 'Le courrier des voisins',
  },
  en: {
    title: 'The Neighborhood',
    open: 'Open the window',
    close: 'Close',
    arrivals: 'New neighbors',
    conversation: 'The conversation',
    game: 'Today’s game',
    gameTitle: 'Who wrote it?',
    gameNote: 'One sentence a day, three authors: everyone plays the same one, then compares.',
    gameQuote: '“There are no bad plants or bad men. There are only bad cultivators.”',
    gameChoices: ['Victor Hugo', 'Émile Zola', 'George Sand'],
    soon: 'Soon',
    on: 'on',
    since: (m) => `arrived in ${m}`,
    count: (n) => `${n} neighbors`,
    from: (n) => `They read from ${n} countries`,
    join: 'Become a neighbor',
    week: 'This week in the Neighborhood',
    weekLead: (a, c) => `${a} new neighbors, ${c} comments.`,
    letters: 'Letters from the neighbors',
  },
}

const month = (iso, lang) =>
  new Date(iso).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', timeZone: 'UTC' })

// A fixed unevenness per neighbour, so they stand in the same places from
// one render to the next.
const jitter = (id, k) => {
  let h = 7
  for (const c of id + k) h = (h * 31 + c.charCodeAt(0)) | 0
  return (((h % 1000) + 1000) % 1000) / 1000
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNeighbourhood(lang) {
  const [neighbours, setNeighbours] = useState([])
  const [comments, setComments] = useState([])
  const [weekAgo] = useState(() => Date.now() - 7 * 864e5)
  useEffect(() => {
    supabase
      .from('neighbours')
      .select('id, first_name, avatar_path, location, activity, activity_fr, activity_en, created_at')
      .order('created_at', { ascending: false })
      .then(({ data }) => setNeighbours(data ?? []))
    supabase
      .from('article_comments')
      .select('id, article_id, body, created_at, first_name, user_id')
      .order('created_at', { ascending: false })
      .limit(5)
      .then(async ({ data }) => {
        const list = data ?? []
        const ids = [...new Set(list.map((c) => c.article_id))]
        const articles = ids.length
          ? await client.fetch('*[_id in $ids]{ _id, title, "slug": slug.current, section, language }', { ids })
          : []
        const byId = Object.fromEntries(articles.map((a) => [a._id, a]))
        setComments(list.map((c) => ({ ...c, article: byId[c.article_id] })))
      })
  }, [])
  const names = useMemo(() => Object.fromEntries(countries(lang).map((c) => [c.value, c.label])), [lang])
  return {
    weekAgo,
    comments,
    neighbours: neighbours.map((n) => ({
      ...n,
      doing: n[`activity_${lang}`] ?? n.activity,
      country: names[n.location] ?? n.location,
      small: smallAvatarUrl(n.avatar_path),
      full: avatarUrl(n.avatar_path),
    })),
  }
}

function Portrait({ n, className }) {
  return (
    <img
      className={className}
      src={n.small}
      onError={(e) => {
        if (e.currentTarget.src !== n.full) e.currentTarget.src = n.full
      }}
      alt=""
    />
  )
}

// A drawn window onto the neighbourhood: a few neighbours strolling to and
// fro behind its panes. A click opens it full screen.
export function Window({ neighbours, w, shape = 'wide', onOpen, count }) {
  const shown = neighbours.slice(0, shape === 'wide' ? 14 : shape === 'tall' ? 9 : 6)
  return (
    <button type="button" className={`nhi-window nhi-window--${shape}`} onClick={onOpen} aria-label={w.open}>
      <span className="nhi-window-inside">
        {shown.map((n, i) => (
          <span
            key={n.id}
            className="nhi-stroller"
            style={{
              left: `${(i / shown.length) * 92 + jitter(n.id, 'x') * 6}%`,
              bottom: `${4 + jitter(n.id, 'y') * (shape === 'tall' ? 70 : 30)}%`,
              animationDuration: `${9 + jitter(n.id, 'd') * 10}s`,
              animationDelay: `-${jitter(n.id, 'o') * 10}s`,
            }}
          >
            <Portrait n={n} />
          </span>
        ))}
      </span>
      {shape !== 'round' && <span className="nhi-window-bars" />}
      <DrawnFrame seed={7} wobble={0.6} />
      <span className="nhi-window-label">
        {count != null && <>{w.count(count)} · </>}
        {w.open} →
      </span>
    </button>
  )
}

// Full screen: every neighbour in their habitat, scattered across the
// page, strolling slowly; their name and what they do on hover.
export function Habitat({ neighbours, w, onClose }) {
  useEffect(() => {
    const key = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', key)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', key)
      document.body.style.overflow = ''
    }
  }, [onClose])
  const columns = 12
  return (
    <div className="nhi-habitat" role="dialog" aria-label={w.title}>
      <button type="button" className="nhi-habitat-close" onClick={onClose}>{w.close} ×</button>
      <div className="nhi-habitat-ground">
        {neighbours.map((n, i) => {
          const col = i % columns
          const row = Math.floor(i / columns)
          return (
            <figure
              key={n.id}
              className="nhi-dweller"
              style={{
                left: `${(col + 0.15 + jitter(n.id, 'x') * 0.7) * (100 / columns)}%`,
                top: `${row * 150 + 40 + jitter(n.id, 'y') * 60}px`,
                animationDuration: `${12 + jitter(n.id, 'd') * 14}s`,
                animationDelay: `-${jitter(n.id, 'o') * 14}s`,
              }}
            >
              <Portrait n={n} />
              <figcaption>
                {n.first_name}
                {n.doing && <span>{n.doing}</span>}
              </figcaption>
            </figure>
          )
        })}
      </div>
    </div>
  )
}

export function Arrivals({ neighbours, w, lang, max = 4 }) {
  return (
    <div className="nhi-block">
      <h3 className="nhi-kicker">{w.arrivals}</h3>
      <ul className="nhi-arrivals">
        {neighbours.slice(0, max).map((n) => (
          <li key={n.id}>
            <Portrait n={n} />
            <span>
              <span className="nhi-name">{n.first_name}</span>
              {n.doing && <span className="nhi-doing">{n.doing}</span>}
              <span className="nhi-meta">{[n.country, w.since(month(n.created_at, lang))].filter(Boolean).join(' · ')}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Conversation({ comments, w, lang, title, large }) {
  return (
    <div className="nhi-block">
      <h3 className="nhi-kicker">{title ?? w.conversation}</h3>
      <ol className={`nhi-comments${large ? ' nhi-comments--large' : ''}`}>
        {comments.map((c) => (
          <li key={c.id}>
            <p className="nhi-comment-body">{c.body}</p>
            <p className="nhi-meta">
              {c.first_name} {w.on}{' '}
              {c.article ? (
                <Link to={`/${c.article.language ?? lang}/${rubriqueOf(c.article.section)}/${c.article.slug}`}>{c.article.title}</Link>
              ) : '…'}
            </p>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function Game({ w, large }) {
  return (
    <div className={`nhi-block nhi-game${large ? ' nhi-game--large' : ''}`}>
      <h3 className="nhi-kicker">{w.game} · <span className="nhi-soon">{w.soon}</span></h3>
      <p className="nhi-game-title">{w.gameTitle}</p>
      <p className="nhi-game-quote">{w.gameQuote}</p>
      <div className="nhi-game-choices">
        {w.gameChoices.map((c) => (
          <span key={c} className="nhi-game-choice">
            <DrawnFrame seed={c.length} wobble={0.5} />
            <span>{c}</span>
          </span>
        ))}
      </div>
      <p className="nhi-meta">{w.gameNote}</p>
    </div>
  )
}

export function Countries({ neighbours, w }) {
  const counts = {}
  for (const n of neighbours) if (n.country) counts[n.country] = (counts[n.country] ?? 0) + 1
  const list = Object.entries(counts).sort((a, b) => b[1] - a[1])
  return (
    <p className="nhi-countries">
      <span className="nhi-kicker">{w.from(list.length)}</span>{' '}
      {list.slice(0, 12).map(([c, k]) => `${c} ${k}`).join(' · ')}
      {list.length > 12 && ' …'}
    </p>
  )
}
