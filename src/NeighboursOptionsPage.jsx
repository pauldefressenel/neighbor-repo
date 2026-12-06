import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAccount } from './account'
import { avatarUrl, supabase } from './supabase'
import { countries } from './countries'
import './NeighboursOptionsPage.css'

// TEMPORARY: how the neighbours appear together on the website's
// Voisinage, /:lang/neighbours-options. Real neighbours from the public
// `neighbours` view; the signed-in reader, if they have a portrait, is
// among them and marked. Delete this file, its CSS and its route once one
// is chosen (and only when asked).

const W = {
  fr: { you: 'Vous', since: (m) => `Depuis ${m}`, recent: 'Derniers arrivés', count: (n) => `${n} voisins` },
  en: { you: 'You', since: (m) => `Since ${m}`, recent: 'Latest arrivals', count: (n) => `${n} neighbors` },
}

const OPTIONS = {
  A: 'One at a time, as on the app: the portrait, the first name, what they are doing, since when',
  B: 'Five rows, small, each turning sideways without end at its own pace',
  C: 'A street: one long row, scrolled sideways, each with their name and activity',
  D: 'The register: a list in columns, newest first, the portrait small beside the words',
  E: 'The crowd: every portrait together, close and a little uneven; the name on hover',
}

const month = (iso, lang) =>
  new Date(iso).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', timeZone: 'UTC' })
const monthYear = (iso, lang) =>
  new Date(iso).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })

function useNeighbours(lang) {
  const { member } = useAccount() ?? {}
  const [list, setList] = useState([])
  useEffect(() => {
    supabase
      .from('neighbours')
      .select('id, first_name, avatar_path, location, activity, activity_fr, activity_en, created_at')
      .order('created_at', { ascending: false })
      .then(({ data }) => setList(data ?? []))
  }, [])
  const names = Object.fromEntries(countries(lang).map((c) => [c.value, c.label]))
  return list.map((n) => ({
    ...n,
    you: n.id === member?.id,
    doing: n[`activity_${lang}`] ?? n.activity,
    country: names[n.location] ?? n.location,
    src: avatarUrl(n.avatar_path),
  }))
}

function OneAtATime({ list, w, lang }) {
  const shown = list.filter((n) => n.doing)
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!shown.length) return
    const t = setInterval(() => setI((k) => (k + 1) % shown.length), 2200)
    return () => clearInterval(t)
  }, [shown.length])
  const n = shown[i]
  if (!n) return null
  return (
    <div className="nbo-one" key={n.id}>
      <img src={n.src} alt="" />
      <p className="nbo-name">{n.first_name}</p>
      <p className="nbo-doing">{n.doing}</p>
      <p className="nbo-since">{w.since(month(n.created_at, lang))}</p>
    </div>
  )
}

// Five rows, each turning sideways without end at its own pace: each row's
// neighbours twice in a track that slides by half its length, then starts
// again unseen.
const ROWS = 5
const PACES = [70, 95, 60, 85, 75] // seconds for a row to go round

function Grid({ list, w }) {
  const ordered = [...list.filter((n) => n.you), ...list.filter((n) => !n.you)]
  const rows = Array.from({ length: ROWS }, (_, r) => ordered.filter((_, k) => k % ROWS === r))
  return (
    <div className="nbo-rows">
      {rows.map((row, r) => (
        <div key={r} className="nbo-row">
          <div className="nbo-track" style={{ animationDuration: `${PACES[r]}s` }}>
            {[0, 1].map((copy) =>
              row.map((n) => (
                <figure key={`${copy}-${n.id}`} className={n.you ? 'nbo-you' : ''} aria-hidden={copy === 1 || undefined}>
                  <img src={n.src} alt="" loading="lazy" />
                  <figcaption>
                    {n.first_name}
                    {n.you && <span className="nbo-you-mark"> · {w.you}</span>}
                  </figcaption>
                </figure>
              )),
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

function Street({ list, w }) {
  return (
    <div className="nbo-street">
      {list.map((n) => (
        <figure key={n.id} className={n.you ? 'nbo-you' : ''}>
          <img src={n.src} alt="" loading="lazy" />
          <p className="nbo-name">{n.first_name}{n.you && <span className="nbo-you-mark"> · {w.you}</span>}</p>
          {n.doing && <p className="nbo-doing">{n.doing}</p>}
        </figure>
      ))}
    </div>
  )
}

function Register({ list, w, lang }) {
  return (
    <div className="nbo-register">
      <p className="nbo-register-head">{w.recent} · {w.count(list.length)}</p>
      <ol>
        {list.slice(0, 24).map((n) => (
          <li key={n.id} className={n.you ? 'nbo-you' : ''}>
            <img src={n.src} alt="" loading="lazy" />
            <span>
              <span className="nbo-register-name">{n.first_name}{n.you && <span className="nbo-you-mark"> · {w.you}</span>}</span>
              {n.doing && <span className="nbo-register-doing">{n.doing}</span>}
              <span className="nbo-register-meta">{[n.country, monthYear(n.created_at, lang)].filter(Boolean).join(' · ')}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

// A fixed unevenness per neighbour, so the crowd stands still between
// renders.
const jitter = (id, k) => {
  let h = 0
  for (const c of id + k) h = (h * 31 + c.charCodeAt(0)) | 0
  return ((h % 1000) + 1000) % 1000 / 1000
}

function Crowd({ list, w }) {
  return (
    <div className="nbo-crowd">
      {list.map((n) => (
        <figure
          key={n.id}
          className={n.you ? 'nbo-you' : ''}
          style={{ transform: `translateY(${(jitter(n.id, 'y') - 0.5) * 22}px) rotate(${(jitter(n.id, 'r') - 0.5) * 6}deg)` }}
          title={`${n.first_name}${n.doing ? ` · ${n.doing}` : ''}`}
        >
          <img src={n.src} alt={n.first_name} loading="lazy" />
          <figcaption>{n.first_name}{n.you && ` · ${w.you}`}</figcaption>
        </figure>
      ))}
    </div>
  )
}

export default function NeighboursOptionsPage() {
  const { lang } = useParams()
  const w = W[lang] ?? W.en
  const list = useNeighbours(lang)
  const views = {
    A: <OneAtATime list={list} w={w} lang={lang} />,
    B: <Grid list={list} w={w} />,
    C: <Street list={list} w={w} />,
    D: <Register list={list} w={w} lang={lang} />,
    E: <Crowd list={list} w={w} />,
  }
  return (
    <div className="nbo">
      {Object.entries(OPTIONS).map(([letter, note]) => (
        <section key={letter} className="nbo-option">
          <div className="nbo-head">
            <span className="nbo-letter">{letter}</span>
            <span className="nbo-note">{note}</span>
          </div>
          {views[letter]}
        </section>
      ))}
    </div>
  )
}
