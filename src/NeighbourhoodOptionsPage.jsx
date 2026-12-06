import { Fragment, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAccount } from './account'
import { openAccount } from './commentsData'
import { i18n } from './i18n'
import DrawnFrame from './DrawnFrame'
import PageTitle from './PageTitle'
import Rule from './Rule'
import { avatarUrl, smallAvatarUrl, supabase } from './supabase'
import './NeighbourhoodOptionsPage.css'

// TEMPORARY: how the Voisinage page sets its title, its count and the way
// to join around the turning rows, /:lang/neighborhood-options. Delete this
// file, its CSS and its route once one is chosen (and only when asked).

// The five turning rows tried first (B on /:lang/neighbours-options).
const ROWS = 5
// Seconds for each row to go round once: a different pace per row.
const PACES = [70, 95, 60, 85, 75]

// The neighbours with a portrait, newest first, the signed-in one first of
// all. null while they load.
function useNeighbours() {
  const { member } = useAccount()
  const [list, setList] = useState(null)
  useEffect(() => {
    supabase
      .from('neighbours')
      .select('id, first_name, avatar_path, created_at')
      .order('created_at', { ascending: false })
      .then(({ data }) => setList(data ?? []))
  }, [])
  if (!list) return null
  return [...list.filter((n) => n.id === member?.id), ...list.filter((n) => n.id !== member?.id)]
}

// The five turning rows.
// `middle`, if given, stands between the second and third rows.
function NeighbourRows({ neighbours, you, middle }) {
  const rows = Array.from({ length: ROWS }, (_, r) => neighbours.filter((_, k) => k % ROWS === r))
  return (
    <div className="neighbours-rows">
      {rows.map((row, r) => (
        <Fragment key={r}>
        {r === 2 && middle}
        <div className="neighbours-row">
          <div className="neighbours-track" style={{ animationDuration: `${PACES[r]}s` }}>
            {[0, 1].map((copy) =>
              row.map((n) => (
                <figure
                  key={`${copy}-${n.id}`}
                  className={n.id === you ? 'neighbours-you' : undefined}
                  aria-hidden={copy === 1 || undefined}
                >
                  <img
                    src={smallAvatarUrl(n.avatar_path)}
                    onError={(e) => {
                      // No small copy yet: the full drawing.
                      // And if that is missing too, an empty place
                      // rather than a broken image.
                      const full = avatarUrl(n.avatar_path)
                      if (e.currentTarget.src !== full) e.currentTarget.src = full
                      else e.currentTarget.style.visibility = 'hidden'
                    }}
                    alt=""
                    width="72"
                    height="72"
                  />
                  <figcaption>{n.first_name}</figcaption>
                </figure>
              )),
            )}
          </div>
        </div>
        </Fragment>
      ))}
    </div>
  )
}


const OPTIONS = {
  A: 'As it is: the title, its sentence and asterisk, the rows, then the count and the link',
  B: 'The count is the title; the rows; a drawn button to join',
  C: 'The rows first, straight under the header; then the name, a sentence with the count in it, and the link',
  D: 'The title; the count and the link in a band between drawn lines, in the middle of the rows',
  E: 'Set like a newspaper notice: the title on the left, the count large in red on the right, the sentence and link under them',
}

const W = {
  fr: {
    n: (n) => `${n} voisins`,
    join: 'Devenir voisin',
    sentence: (n) => `Ils sont ${n} à lire The Neighbor, chacun dessiné d’après sa photo, en train de faire ce qu’il aime.`,
    short: 'Chacun dessiné d’après sa photo, en train de faire ce qu’il aime.',
    neighbours: 'voisins',
  },
  en: {
    n: (n) => `${n} neighbors`,
    join: 'Become a neighbor',
    sentence: (n) => `${n} of them read The Neighbor, each drawn from their own photo, doing what they love.`,
    short: 'Each drawn from their own photo, doing what they love.',
    neighbours: 'neighbors',
  },
}

function Join({ w, button }) {
  return button ? (
    <button type="button" className="nho-button" onClick={openAccount}>
      <DrawnFrame fill seed={2} wobble={0.5} />
      <span>{w.join}</span>
    </button>
  ) : (
    <button type="button" className="neighbours-join" onClick={openAccount}>{w.join}</button>
  )
}

function Option({ letter, n, t, w, rows }) {
  switch (letter) {
    case 'A':
      return (
        <>
          <PageTitle intro={<p className="page-intro">{t.intros.neighborhood}</p>}>{t.neighborhood}</PageTitle>
          {rows()}
          <p className="neighbours-foot">{w.n(n)} · <Join w={w} /></p>
        </>
      )
    case 'B':
      return (
        <>
          <PageTitle intro={<p className="page-intro">{w.short}</p>}>{w.n(n)}</PageTitle>
          {rows()}
          <div className="nho-center"><Join w={w} button /></div>
        </>
      )
    case 'C':
      return (
        <>
          {rows()}
          <div className="nho-after">
            <p className="nho-kicker">{t.neighborhood}</p>
            <p className="page-intro">{w.sentence(n)}</p>
            <p className="neighbours-foot nho-tight"><Join w={w} /> →</p>
          </div>
        </>
      )
    case 'D':
      return (
        <>
          <PageTitle>{t.neighborhood}</PageTitle>
          {rows(
            <div className="nho-band">
              <Rule />
              <p className="neighbours-foot nho-tight">{w.n(n)} · <Join w={w} /></p>
              <Rule />
            </div>,
          )}
        </>
      )
    case 'E':
      return (
        <>
          <div className="nho-notice">
            <div>
              <h1 className="nho-notice-title">{t.neighborhood}</h1>
              <p className="page-intro nho-left">{w.short}</p>
              <p className="neighbours-foot nho-left nho-tight"><Join w={w} /></p>
            </div>
            <p className="nho-notice-count">
              {n}
              <span>{w.neighbours}</span>
            </p>
          </div>
          {rows()}
        </>
      )
    default:
      return null
  }
}

export default function NeighbourhoodOptionsPage() {
  const { lang } = useParams()
  const t = i18n[lang] ?? i18n.en
  const w = W[lang] ?? W.en
  const { member } = useAccount()
  const neighbours = useNeighbours()
  if (!neighbours) return <div className="nho" />
  const rows = (middle) => <NeighbourRows neighbours={neighbours} you={member?.id} middle={middle} />
  return (
    <div className="nho">
      {Object.entries(OPTIONS).map(([letter, note]) => (
        <section key={letter} className="nho-option">
          <div className="nho-head">
            <span className="nho-letter">{letter}</span>
            <span className="nho-note">{note}</span>
          </div>
          <Option letter={letter} n={neighbours.length} t={t} w={w} rows={rows} />
        </section>
      ))}
    </div>
  )
}
