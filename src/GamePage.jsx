import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Arrow from './Arrow'
import { useAccount } from './account'
import { openAccount } from './commentsData'
import { addLine, deleteLine, fetchLines, fetchWeeks, thisWeek } from './gamesData'
import { openingOf } from './gameOpenings'
import { SomeMenuDoodles } from './GamesPage'
import './GamePage.css'

// A game's own page, the Cadavre Exquis en Vers (/:lang/games/vers) or the
// Cadavre Exquis en Prose (/:lang/games/prose), while GAMES_OPEN, opened by its
// « Jouer » on the Games page: one arrives on the whole text the
// neighbours have written this week, each sentence (or each verse, one a
// line) under a highlighter, six colours in turn;
// the pointer on a sentence shows its writer's first name (a key under the
// text saying who is who was taken out). One adds a sentence at the end, typed
// straight into the text in one's own colour. (F of six: the first name
// small before each sentence, a sentence a line with the names in the
// margin as in a play, underlined with the name after it, the name over
// the start of the sentence, and lighter highlights were turned down; and
// before them, five set-ups where only the last sentences showed.)
// The lines are kept in Supabase (gamesData.js): a new poem and story each
// Monday, the past weeks readable from links under the text
// (?semaine=2026-12-14), one line a day per neighbour, game and language;
// the English games are their own.

// Highlighter colours, soft enough to read through: six, in turn, line
// after line (yellow, blue, green, pink, lilac, orange, then yellow again).
const INKS = ['#F3D36B', '#A9CFF0', '#C3D66A', '#F4B6B0', '#CDBDF0', '#F7C08A']
const inkAt = (i) => INKS[i % INKS.length]

// The longest line, in characters (the database allows 400).
const MAX = { vers: 120, prose: 400 }

const WORDS = {
  fr: {
    games: 'Jeux',
    vers: {
      name: 'Cadavre Exquis en Vers',
      rule: 'Ajoutez un vers à ce poème. Chacun reprend là où le précédent s’est arrêté.',
      yours: 'Votre vers…',
      add: 'Ajouter mon vers',
      signIn: 'Connectez-vous pour ajouter votre vers',
      done: 'Votre vers est ajouté. Revenez demain pour le suivant.',
      remove: 'Retirer mon vers',
    },
    prose: {
      name: 'Cadavre Exquis en Prose',
      rule: 'Ajoutez une phrase à cette nouvelle. Chacun reprend là où le précédent s’est arrêté.',
      yours: 'Votre phrase…',
      add: 'Ajouter ma phrase',
      signIn: 'Connectez-vous pour ajouter votre phrase',
      done: 'Votre phrase est ajoutée. Revenez demain pour la suivante.',
      remove: 'Retirer ma phrase',
    },
    profile: 'Terminez votre profil pour jouer',
    you: 'Vous',
    failed: 'Cela n’a pas marché. Réessayez dans un instant.',
    earlier: 'Semaine précédente',
    later: 'Semaine suivante',
    week: (d) => `Semaine du ${d}`,
    back: 'Cette semaine',
  },
  en: {
    games: 'Games',
    vers: {
      name: 'Exquisite Corpse in Verse',
      rule: 'Add a line to this poem. Each one picks up where the last one left off.',
      yours: 'Your line…',
      add: 'Add my line',
      signIn: 'Sign in to add your line',
      done: 'Your line is in. Come back tomorrow for the next.',
      remove: 'Take back my line',
    },
    prose: {
      name: 'Exquisite Corpse in Prose',
      rule: 'Add a sentence to this story. Each one picks up where the last one left off.',
      yours: 'Your sentence…',
      add: 'Add my sentence',
      signIn: 'Sign in to add your sentence',
      done: 'Your sentence is in. Come back tomorrow for the next.',
      remove: 'Take back my sentence',
    },
    profile: 'Finish your profile to play',
    you: 'You',
    failed: 'That didn’t work. Try again in a moment.',
    earlier: 'Previous week',
    later: 'Next week',
    week: (d) => `Week of ${d}`,
    back: 'This week',
  },
}

// "14 décembre" / "December 14" for a week's Monday.
const weekDay = (week, lang) =>
  new Date(`${week}T12:00:00Z`).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'long', timeZone: 'UTC' })

// The day in Paris of a moment, as "2026-12-17".
const parisDay = (when) => new Date(when).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' })

// The highlighter, a felt-tip: an SVG band drawn per sentence in its
// colour, its edges wavering a little, its start square and set a touch
// low, stretched over each line the sentence takes. (Chosen 2026-12-11 of
// six: a flat band, two passes of the marker, coloured-pencil hatching, a
// watercolour wash and a thick stroke under the letters.)
const seeded = (seed) => {
  let h = seed * 9301 + 49297
  return () => {
    h = (h * 9301 + 49297) % 233280
    return h / 233280
  }
}

// A band from x 0 to 400 between `top` and `bottom` (of 40), each edge
// wavering by `wobble`, its end rounded.
function band(rand, top, bottom, wobble) {
  const n = 8
  const step = 400 / n
  // Lower at its start, as a marker set down a little low, rising to the
  // line within the first third: the whole band moves down, its height
  // the same (narrowing it there drew a wedge).
  const drop = (k) => 1.4 * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, k / (n / 3))))
  let d = `M${(0.5 + rand() * 1).toFixed(1)} ${(top + drop(0) + rand() * wobble).toFixed(1)}`
  for (let k = 1; k <= n; k++) d += ` L${(k === n ? 396 - rand() * 4 : k * step).toFixed(1)} ${(top + drop(k) + (rand() - 0.5) * 2 * wobble).toFixed(1)}`
  d += ` C400 ${top + 4} 401 ${bottom - 4} ${(395 - rand() * 4).toFixed(1)} ${(bottom + (rand() - 0.5) * wobble).toFixed(1)}`
  for (let k = n - 1; k >= 1; k--) d += ` L${(k * step).toFixed(1)} ${(bottom + drop(k) + (rand() - 0.5) * 2 * wobble).toFixed(1)}`
  // Its start square: straight down from the first point, barely leaning.
  d += ` L${(0.5 + rand() * 1).toFixed(1)} ${(bottom + drop(0)).toFixed(1)} Z`
  return d
}

const svgUrl = (inner, w = 400, h = 40) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${inner}</svg>`)}")`

// The first name's label over a sentence: the same felt-tip, a shorter
// stroke drawn in its own way, a little steadier.
const label = (colour, i) =>
  `${svgUrl(`<path d='${band(seeded(i + 31), 4, 36, 1.2)}' fill='${colour}' fill-opacity='0.9'/>`)} 0 0 / 100% 100% no-repeat`

const highlight = (colour, i) => ({
  background: `${svgUrl(`<path d='${band(seeded(i + 7), 1, 32, 0.9)}' fill='${colour}' fill-opacity='0.55'/>`)} 0 0 / 100% 100% no-repeat`,
})

// The drawing by the game's name: one of the two the phone's Games page
// shows beside it, each visit taking the next of four turns (one drawing
// right of the top word, the other right, the first left, the other left),
// tilted a little, one way then the other.
const NAME_DOODLES = { vers: ['eye', 'lips'], prose: ['dice', 'lightning'] }
const TURNS = [-12, 9, 14, -8]
let visits = 0

export default function GamePage({ game }) {
  const { lang } = useParams()
  const t = WORDS[lang] ?? WORDS.fr
  const g = t[game]
  const verse = game === 'vers'
  const [search, setSearch] = useSearchParams()
  // This week and today, in Paris, as the page opened.
  const [{ current, today }] = useState(() => ({ current: thisWeek(), today: parisDay(Date.now()) }))
  // Read here and moved on in an effect, so React's double renders in
  // development don't skip a turn.
  const [visit] = useState(() => visits)
  useEffect(() => {
    visits = visit + 1
  }, [visit])
  const week = search.get('semaine') ?? current
  const past = week !== current

  // Anyone can read the game; only a neighbour signed in, with a profile,
  // can add to it. Signed out (or without a profile yet), the field at the
  // end of the text and the button under it open the account panel.
  const account = useAccount()
  const me = account.member
  const canWrite = !!me && !me.needsProfile

  const [lines, setLines] = useState(null)
  const [weeks, setWeeks] = useState([])
  const load = useCallback(async () => {
    const [got, all] = await Promise.all([fetchLines(game, lang, week), fetchWeeks(game, lang)])
    setLines(got ?? [])
    setWeeks(all)
  }, [game, lang, week])
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load()
  }, [load])

  // One line a day: today's own, if written.
  const mineToday = me && lines?.find((l) => l.user_id === me.id && parisDay(l.created_at) === today)
  const open = !past && canWrite && !mineToday
  const asked = !past && account.ready && !canWrite

  const field = useRef(null)
  const [typed, setTyped] = useState(false)
  const focusField = (e) => {
    if (e.target === field.current) return
    e.preventDefault()
    field.current?.focus()
  }
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const send = async () => {
    if (!canWrite) return openAccount()
    const body = (field.current?.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX[game])
    if (!body) return field.current?.focus()
    setBusy(true)
    setError(null)
    const result = await addLine(game, lang, body)
    setBusy(false)
    if (result === 'error') return setError(t.failed)
    if (field.current) field.current.textContent = ''
    setTyped(false)
    load()
  }
  const remove = async () => {
    if (!mineToday) return
    setBusy(true)
    const ok = await deleteLine(mineToday.id)
    setBusy(false)
    if (!ok) return setError(t.failed)
    load()
  }
  // The field takes no more than the longest line.
  const keep = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      send()
    }
  }
  const trim = (e) => {
    const el = e.currentTarget
    if (el.textContent.length > MAX[game]) {
      el.textContent = el.textContent.slice(0, MAX[game])
      const range = document.createRange()
      range.selectNodeContents(el)
      range.collapse(false)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
    }
  }

  // The sentences answer the pointer only after two seconds, so that one
  // first reads the page rather than a sentence lit up under the pointer.
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 2000)
    return () => clearTimeout(timer)
  }, [])
  // Opened from the Games page, it starts at its top.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // The week opens on its first line and two more (gameOpenings.js), then
  // the neighbours' own.
  const opening = openingOf(game, lang, week)
  const shown = lines ? [...opening.lines, ...lines] : []
  // One's own (the field, or the line asking to sign in) takes the next
  // colour in turn.
  const inks = shown.map((_, i) => inkAt(i))
  const myInk = inkAt(shown.length)
  // The weeks either side of this one that have text.
  const at = weeks.indexOf(week)
  const earlier = (at === -1 ? weeks.find((w) => w < week) : weeks[at + 1]) ?? null
  const later = past ? (weeks.slice(0, Math.max(at, 0)).reverse().find((w) => w > week) ?? current) : null
  const goTo = (w) => setSearch(w === current ? {} : { semaine: w })

  const doodleShape = NAME_DOODLES[verse ? 'vers' : 'prose'][visit % 2]
  const doodleLeft = Math.floor(visit / 2) % 2 === 1
  const doodle = (where) => (
    <span className={`pg-doodle ${where}`} aria-hidden="true">
      <SomeMenuDoodles places={[[doodleShape, 50, 50, 55, TURNS[visit % 4]]]} />
    </span>
  )

  return (
    <main className="main pg">
      {/* Back to Jeux: the article page's arrow, alone, at its size. */}
      <Link to={`/${lang}/games`} className="pg-back" aria-label={t.games}>
        <Arrow />
      </Link>
      <header className="pg-heading">
        <div>
          <h2 className="pg-name">
            {/* The drawing (NAME_DOODLES): on phones, where the first word
                stands alone, left or right of that word, « Cadavre ⚀ /
                Exquis en Prose »; on desktop always right of the name. */}
            {doodleLeft && doodle('pg-doodle--phone pg-doodle--left')}
            {g.name.split(' ')[0]}
            {!doodleLeft && doodle('pg-doodle--phone')}{' '}
            <span className="pg-name-rest">
              {g.name.split(' ').slice(1).join(' ')}
              {doodle('pg-doodle--wide')}
            </span>
          </h2>
          <p className="pg-rule">{past ? t.week(weekDay(week, lang)) : g.rule}</p>
        </div>
      </header>
      {/* One asterisk, the page title's, under the heading. */}
      <div className="pg-asterism" aria-hidden="true">
        <span>*</span>
      </div>
      {/* The week's title. */}
      <h3 className="pg-title">{opening.title}</h3>
      {/* Verses stand one a line; sentences follow one another. */}
      <p className={['pg-text', verse && 'pg-verse', ready && 'pg-ready'].filter(Boolean).join(' ')}>
        {shown.map((l, i) => (
          <span key={l.id} className="pg-line-of" style={{ '--i': i }}>
            <span className="pg-s" style={{ '--ink-hl': inks[i], '--name-hl': label(inks[i], i) }} data-name={l.first_name}>
              <span className="pg-hl" style={highlight(inks[i], i)}>
                {l.body}
              </span>
            </span>{' '}
          </span>
        ))}
        {/* One's own, typed straight into the text; signed out, the same
            place asks to sign in. */}
        {lines && open && (
          <span className="pg-line-of" style={{ '--i': shown.length }}>
            {/* A click anywhere on the line puts the caret in it; the
                placeholder stands after the caret, apart from the field
                (as its ::before, the caret didn't show). */}
            <span className="pg-s pg-you" style={{ '--ink-hl': myInk }} data-name={t.you} onMouseDown={focusField}>
              <span className="pg-hl" style={highlight(myInk, 99)}>
                <span
                  ref={field}
                  className="pg-you-field"
                  contentEditable={!busy}
                  suppressContentEditableWarning
                  onKeyDown={keep}
                  onInput={(e) => {
                    trim(e)
                    setTyped(e.currentTarget.textContent.length > 0)
                  }}
                />
                {!typed && <span className="pg-you-hint" aria-hidden="true">{g.yours}</span>}
              </span>
            </span>
          </span>
        )}
        {lines && asked && (
          <span className="pg-line-of" style={{ '--i': shown.length }}>
            {/* A span acting as a button, not a <button>: a button can't
                break across lines, so in the story it jumped to the next
                line whole instead of running on after the last sentence. */}
            <span
              role="button"
              tabIndex={0}
              className="pg-s pg-you pg-ask"
              style={{ '--ink-hl': myInk }}
              onClick={openAccount}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  openAccount()
                }
              }}
            >
              <span className="pg-hl" style={highlight(myInk, 99)}>
                {me ? t.profile : g.signIn}
              </span>
            </span>
          </span>
        )}
      </p>
      {lines && (
        <div className="pg-add" style={{ '--i': shown.length + 1 }}>
          {!past && !mineToday && canWrite && (
            // Signed in, « Ajouter mon vers » shows only once something is
            // written in the field. Signed out, no button: the line at the
            // end of the text already asks them to sign in.
            <button
              type="button"
              className={!typed ? 'pg-send pg-send--waiting' : 'pg-send'}
              onClick={send}
              disabled={!account.ready || busy}
              tabIndex={!typed ? -1 : undefined}
            >
              {g.add}
              <span className="pg-send-arrow">
                <Arrow />
              </span>
            </button>
          )}
          {!past && mineToday && (
            <p className="pg-done">
              {g.done}{' '}
              <button type="button" className="pg-remove" onClick={remove} disabled={busy}>{g.remove}</button>
            </p>
          )}
          {error && <p className="pg-error">{error}</p>}
          {(earlier || later) && (
            <p className="pg-weeks">
              {earlier && <button type="button" onClick={() => goTo(earlier)}>‹ {t.earlier}</button>}
              {later && <button type="button" className="pg-later" onClick={() => goTo(later)}>{later === current ? t.back : t.later} ›</button>}
            </p>
          )}
        </div>
      )}
    </main>
  )
}
