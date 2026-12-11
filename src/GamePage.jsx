import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Rule from './Rule'
import Arrow from './Arrow'
import DrawnNumeral from './DrawnNumeral'
import { useAccount } from './account'
import { openAccount } from './commentsData'
import './GamePage.css'

// A game's own page, the Cadavre en Vers (/:lang/games/vers) or the
// Cadavre en Prose (/:lang/games/prose), while GAMES_OPEN, opened by its
// « Jouer » on the Games page: one arrives on the whole text the
// neighbours have written so far, each sentence (or each verse, one a
// line) under a highlighter in its writer's colour (one colour a
// neighbour);
// the pointer on a sentence shows its writer's first name (a key under the
// text saying who is who was taken out). One adds a sentence at the end, typed
// straight into the text in one's own colour. (F of six: the first name
// small before each sentence, a sentence a line with the names in the
// margin as in a play, underlined with the name after it, the name over
// the start of the sentence, and lighter highlights were turned down; and
// before them, five set-ups where only the last sentences showed.)
// A still picture for now, in French: the text and names are made up, one
// can type, nothing is sent.

// Highlighter colours, soft enough to read through.
const INKS = ['#F3D36B', '#A9CFF0', '#C3D66A', '#F4B6B0', '#CDBDF0', '#F6C08A', '#B8E3CF', '#F2A7C3']
const YOU = '#F7C9A8'


const GAMES = {
  vers: {
    n: 'I',
    name: 'Cadavre en Vers',
    rule: 'Chaque voisin ajoute un vers au poème.',
    yours: 'Votre vers…',
    add: 'Ajouter mon vers',
    signIn: 'Connectez-vous pour ajouter votre vers',
    count: (k) => `${k} vers`,
    each: 'un vers chacun',
    lines: [
      ['Claire', 'Le soir descend sans bruit sur les toits de zinc,'],
      ['Tom', 'Une fenêtre s’allume, puis une autre, puis dix,'],
      ['Inès', 'On entend dans la cour un piano qui hésite,'],
      ['Paul', 'Et la Seine emporte les lampes du soir.'],
    ],
  },
  prose: {
    n: 'II',
    name: 'Cadavre en Prose',
    rule: 'Chaque voisin ajoute une phrase à l’histoire.',
    yours: 'Votre phrase…',
    add: 'Ajouter ma phrase',
    signIn: 'Connectez-vous pour ajouter votre phrase',
    count: (k) => `${k} phrases`,
    each: 'une phrase chacun',
    lines: [
      ['Ana', 'Le facteur ne passait plus depuis mardi.'],
      ['Victor', 'Personne, dans l’immeuble, n’osait demander pourquoi.'],
      ['Jules', 'Au troisième, Madame Roux s’était mise à écrire des lettres à son propre nom, pour entendre encore le bruit de la boîte.'],
      ['Nora', 'Le chat de la concierge, lui, attendait chaque matin devant la porte, comme s’il savait quelque chose.'],
    ],
  },
}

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
  background: `${svgUrl(`<path d='${band(seeded(i + 7), 1, 32, 2)}' fill='${colour}' fill-opacity='0.72'/>`)} 0 0 / 100% 100% no-repeat`,
})

export default function GamePage({ game }) {
  const g = GAMES[game]
  const verse = game === 'vers'
  const names = [...new Set(g.lines.map(([n]) => n))]
  const inkOf = (name) => INKS[names.indexOf(name) % INKS.length]

  const { lang } = useParams()
  // Anyone can read the game; only a neighbour signed in, with a profile,
  // can add to it. Signed out (or without a profile yet), the field at the
  // end of the text and the button under it open the account panel.
  const account = useAccount()
  const canWrite = !!account.member && !account.member.needsProfile
  const asked = account.ready && !canWrite
  const askLabel = account.member ? 'Terminez votre profil pour jouer' : g.signIn
  // The sentences answer the pointer only after two seconds, so that one
  // first reads the page rather than a sentence lit up under the pointer.
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 2000)
    return () => clearTimeout(t)
  }, [])
  // Opened from the Games page, it starts at its top.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  return (
    <main className="main pg">
      <Link to={`/${lang}/games`} className="pg-back">
        <Arrow /> Jeux
      </Link>
      <header className="pg-heading">
        <DrawnNumeral n={g.n} height={72} apart />
        <div>
          <h2 className="pg-name">{g.name}</h2>
          <p className="pg-rule">{g.rule}</p>
        </div>
      </header>
      <Rule className="pg-line" />
      {/* Verses stand one a line; sentences follow one another. */}
      <p className={['pg-text', verse && 'pg-verse', ready && 'pg-ready'].filter(Boolean).join(' ')}>
        {g.lines.map(([name, s], i) => (
          <span key={i} className="pg-line-of" style={{ '--i': i }}>
            <span className="pg-s" style={{ '--ink-hl': inkOf(name), '--name-hl': label(inkOf(name), i) }} data-name={name}>
              <span className="pg-hl" style={highlight(inkOf(name), i)}>
                {s}
              </span>
            </span>{' '}
          </span>
        ))}
        {/* One's own, typed straight into the text; signed out, the same
            place asks to sign in. */}
        {canWrite && (
          <span className="pg-line-of" style={{ '--i': g.lines.length }}>
            <span className="pg-s pg-you" style={{ '--ink-hl': YOU }} data-name="Vous">
              <span className="pg-hl" style={highlight(YOU, 99)}>
                <span className="pg-you-field" contentEditable suppressContentEditableWarning data-placeholder={g.yours} />
              </span>
            </span>
          </span>
        )}
        {asked && (
          <span className="pg-line-of" style={{ '--i': g.lines.length }}>
            <button type="button" className="pg-s pg-you pg-ask" style={{ '--ink-hl': YOU }} onClick={openAccount}>
              <span className="pg-hl" style={highlight(YOU, 99)}>
                {askLabel}
              </span>
            </button>
          </span>
        )}
      </p>
      <div className="pg-add" style={{ '--i': g.lines.length + 1 }}>
        <button type="button" className="pg-send" onClick={canWrite ? undefined : openAccount} disabled={!account.ready}>
          {canWrite ? g.add : 'Se connecter'}
          <span className="pg-send-arrow">
            <Arrow />
          </span>
        </button>
        <p className="pg-meta">
          {g.count(g.lines.length)} · {names.length} voisins · {g.each}
        </p>
      </div>
    </main>
  )
}
