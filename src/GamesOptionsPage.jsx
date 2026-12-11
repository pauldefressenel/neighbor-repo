import { useState } from 'react'
import { openAccount } from './commentsData'
import './PageTitle.css'
import Rule from './Rule'
import DrawnNumeral from './DrawnNumeral'
import Arrow from './Arrow'
import './GamesOptionsPage.css'

// (B, the split page, C, the folded sheets, D, numbered, then A, F, G and
// E's takes E1–E3 were turned down; the page shows E alone, with doodles
// in colour round the games, gathered close to them (ink alone was the
// other look).)
// TEMPORARY: the Games page's entrance, /:lang/games-options: the page "Jeux"
// in the nav opens, two weekly games written by the neighbours together, the
// Cadavre en vers on the left and the Cadavre en prose on the right; a click
// on one opens it (its own page, not here). Four set-ups: A, two drawn
// cards; B, the page split in two by a drawn line, the names large; C, two
// folded sheets; D, numbered like the Manifesto. Still pictures, in French:
// nothing opens. Delete this file, its CSS and its route once one is chosen
// (and only when asked).

const GAMES = [
  {
    n: 'I',
    name: 'Cadavre en Vers',
    short: 'en vers',
    rule: 'Un vers chacun. Vous ne voyez que le précédent.',
    week: '9 vers sur 14',
    people: '9 voisins y ont écrit cette semaine',
    ends: 'Dévoilé dimanche',
    teaser: '« … et la Seine emporte les lampes du soir »',
    folds: ['Claire', 'Tom', 'Inès', 'Paul', 'Sofia', 'Marc', 'Léa', 'Hugo'],
  },
  {
    n: 'II',
    name: 'Cadavre en Prose',
    short: 'en prose',
    rule: 'Une ou deux phrases chacun. Vous ne voyez que les deux dernières.',
    week: '12 contributions',
    people: '12 voisins y ont écrit cette semaine',
    ends: 'Dévoilée dimanche',
    teaser: '« … une tasse propre attendait devant la loge de la concierge. »',
    folds: ['Ana', 'Victor', 'Jules', 'Nora', 'Paul', 'Lise', 'Omar', 'Claire', 'Tom', 'Inès', 'Ben'],
  },
]

function Play({ label = 'Jouer' }) {
  return (
    <span className="ge-play">
      {label} <span className="ge-play-arrow"><Arrow /></span>
    </span>
  )
}

// Doodles scattered round each game, drawn for this page in the manner the
// user liked (loose pen shapes, a few filled with a flat colour): each is a
// path in a 40×40 box. The verse game gets a quill, a moon and stars; the
// prose game a page, a speech bubble and a cup; both share loops and
// sparkles.
const SHAPES = {
  note: 'M14 30 C14 34 7 35 6.5 31.5 C6 28 12 26.5 14 29 L14 9 L33 5 L33 26 C33 30 26 31 25.5 27.5 C25 24 31 22.5 33 25 M14 15 L33 11',
  sparkle: 'M20 3 C21 14 25 19 37 20 C25 21 21 26 20 37 C19 26 15 21 3 20 C15 19 19 14 20 3 Z',
  star: 'M20 4 L24 15 L36 15.5 L26.5 22.5 L30.5 35 L20 27.5 L9.5 35 L13.5 22.5 L4 15.5 L16 15 Z',
  heart: 'M20 34 C9 26 3 18 6.5 11 C10 5 17 6.5 20 12.5 C23 6.5 30.5 4.5 34 11 C37.5 18 31 26 20 34 Z',
  cloud: 'M9 29 C3 29 2.5 20.5 9.5 20 C8.5 13 17 9.5 21.5 14.5 C24.5 8.5 34.5 10.5 33 18.5 C39 19.5 38.5 29 32 29 Z',
  loops: 'M1 32 C9 22 15 15 21 15 C27 15 27.5 23 22.5 23 C17.5 23 19.5 12.5 27.5 10.5 C33.5 9 37.5 12.5 39.5 16.5',
  curl: 'M12 5 C5 11 6 22 12 25 C18 28 19 19 13.5 19.5 C8.5 20 8 30 17 36',
  dot: 'M20 17 C22 17 23 18.5 23 20 C23 21.5 22 23 20 23 C18 23 17 21.5 17 20 C17 18.5 18 17 20 17 Z',
  quill: 'M35 3 C24 6 13 16 9 31 M35 3 C33 13 25 25 11 31 C9 31.5 9 31 9 31 M20 17 C16 22 13 26 9 31 L6 37',
  moon: 'M25 5 C13 7 9 22 17 31 C23 37 33 35 37 29 C27 31 18 22 25 5 Z',
  page: 'M8 5 L27 5 L33 11 L33 36 L8 36 Z M27 5 C27 8 27 10 27 11 L33 11 M13 17 L28 17 M13 22 L28 22 M13 27 L23 27',
  bubble: 'M5 9 C5 4 35 4 35 9 L35 23 C35 28 31 28 19 28 L10 35 L12 28 C6 28 5 27 5 23 Z',
  cup: 'M8 15 L30 15 C30 27 26 33 19 33 C12 33 8 27 8 15 Z M30 18 C36 17 37 25 29 26 M14 5 C12 8 16 9 14 12 M21 4 C19 7 23 8 21 11',
}

const BLUE = '#A9CFF0'
const GREEN = '#C3D66A'
const RED = 'var(--red)'

// [shape, left %, top %, size px, turn °, fill]
const DOODLES = [
  [
    ['cloud', 14, 21, 88, 0, GREEN],
    ['moon', 79, 17, 76, 10, BLUE],
    ['sparkle', 90, 39, 49, 0, GREEN],
    ['star', 28, 86, 57, 12, RED],
    ['heart', 76, 78, 49, -10, RED],
  ],
  [
    ['bubble', 18, 18, 87, -6, GREEN],
    ['sparkle', 49, 14, 42, 0, BLUE],
    ['cloud', 82, 77, 99, 0, BLUE],
    ['star', 93, 45, 46, -12, GREEN],
    ['heart', 7, 48, 42, 8, RED],
    ['moon', 20, 80, 62, -14, RED],
  ],
]

// Each doodle "boils", as frame-by-frame hand drawing does: three versions
// of its line, each point nudged a little (seeded, so they stay put), shown
// in turn a few times a second. They pop in one after another as the page
// opens.
const FRAMES = 3

function jitter(d, seed) {
  let h = seed * 9301 + 49297
  const rand = () => {
    h = (h * 9301 + 49297) % 233280
    return h / 233280
  }
  return d.replace(/-?\d+(\.\d+)?/g, (n) => (Number(n) + (rand() - 0.5) * 1.6).toFixed(2))
}

// `ink` draws every doodle in ink alone, without the colours.
function Doodles({ set, ink, offset = 0 }) {
  return (
    <span className="ge-doodles" aria-hidden="true">
      {set.map(([shape, left, top, size, turn, fill], i) => (
        <span
          key={i}
          className="ge-doodle"
          style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, '--turn': `${turn}deg`, '--pop': `${(offset + i) * 0.08}s` }}
        >
          {Array.from({ length: FRAMES }, (_, f) => (
            <svg key={f} className="ge-frame" style={{ '--f': f }} viewBox="0 0 40 40" fill="none">
              <path
                d={f === 0 ? SHAPES[shape] : jitter(SHAPES[shape], i * 7 + f * 13 + offset)}
                fill={!ink && fill ? fill : 'none'}
                stroke="var(--ink)"
                strokeWidth={shape === 'dot' ? 3 : 2.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          ))}
        </span>
      ))}
    </span>
  )
}

// E: A without its frames and labels: two columns, the name, the rule,
// "Jouer"; one standing drawn line between them.
// `teaser` adds the last words left open, `big` sets the name large in
// NeighborFont, `people` says how many neighbours wrote this week.
function OptionE({ teaser, big, people, doodles, playLabel }) {
  return (
    <div className="ge-split ge-plain">
      {GAMES.map((g, i) => (
        <a key={g.name} className="ge-half ge-half--plain" href="#" onClick={(e) => e.preventDefault()}>
          {doodles && <Doodles set={DOODLES[i]} ink={doodles === 'ink'} offset={i * DOODLES[0].length} />}
          {/* Set on the left, the block itself in the middle of its half. */}
          <div className="ge-half-inner ge-half-inner--numbered">
            {/* The game's number, large, left of its name. */}
            <DrawnNumeral n={g.n} className="ge-num-drawn" apart />
            <div className="ge-half-words">
            <h3 className={big ? 'ge-name ge-name--big' : 'ge-name'}>{g.name}</h3>
            {teaser && <p className="ge-teaser ge-teaser--plain">{g.teaser}</p>}
            <p className="ge-rule">{g.rule}</p>
            {people && <p className="ge-people">{g.people}</p>}
            </div>
            {/* "Jouer" under the words, outside what the number is centred on. */}
            <div className="ge-half-play"><Play label={playLabel} /></div>
          </div>
          {i === 0 && <Rule vertical className="ge-split-line" />}
        </a>
      ))}
    </div>
  )
}

// The playlist's symbol: D, the headphones, chosen of six (the others stay
// here for now):
// each a list of [path, fill] in a 40×40 box, drawn in ink, the fills flat
// colours, as the doodles. It boils while the playlist plays.
const ICONS = {
  // A: two notes joined by a beam (the first one), in red.
  A: [[SHAPES.note, null]],
  // B: a single quaver, its head filled red.
  B: [
    ['M20 29 C21 33.5 14 36 11.5 33 C9.5 30 15 26 19 28 Z', RED],
    ['M20 30 L20 5 C23 9 30 11 30.5 18 C30.7 21 29 23 27.5 24', null],
  ],
  // C: a record, blue, its label red.
  C: [
    ['M20 3.5 C30 3.5 36.5 10.5 36.5 20 C36.5 30 29.5 36.5 20 36.5 C10 36.5 3.5 29.5 3.5 20 C3.5 10.5 10.5 3.5 20 3.5 Z', BLUE],
    ['M20 14 C23.5 14 26 16.5 26 20 C26 23.5 23.5 26 20 26 C16.5 26 14 23.5 14 20 C14 16.5 16.5 14 20 14 Z', RED],
    ['M9 15 C10.5 11.5 13 9.5 16.5 8.5 M31 25 C29.5 28.5 27 30.5 23.5 31.5', null],
  ],
  // D: headphones, their cups blue (green, then red, first).
  D: [
    ['M7 25 C6 14 12 6 20 6 C28 6 34 14 33 25', null],
    ['M5 23 C5 21 7 20 9.5 20.5 L11.5 21 L11 33 L9 33.5 C6.5 34 5 32 5 30 Z', BLUE],
    ['M35 23 C35 21 33 20 30.5 20.5 L28.5 21 L29 33 L31 33.5 C33.5 34 35 32 35 30 Z', BLUE],
  ],
  // E: a small speaker sending out waves, the speaker red.
  E: [
    ['M5 16 L11 16 L19 9 L19 31 L11 24 L5 24 Z', RED],
    ['M24.5 14.5 C27.5 17.5 27.5 22.5 24.5 25.5 M29 10.5 C34.5 15.5 34.5 24.5 29 29.5', null],
  ],
  // For « Connectez-vous pour jouer » (the left-hand options): a key, its
  // bow blue;
  key: [
    ['M8.5 20 C8.5 15.5 11.5 12.5 15.5 12.5 C19.5 12.5 22.5 15.5 22.5 20 C22.5 24.5 19.5 27.5 15.5 27.5 C11.5 27.5 8.5 24.5 8.5 20 Z', BLUE],
    ['M22.5 20 L36 20 M31.5 20 L31.5 25.5 M35.5 20 L35.5 24', null],
  ],
  // a door, red, ajar on its knob;
  door: [
    ['M10 36 L10 6.5 C10 5 11 4 12.5 4 L27.5 4 C29 4 30 5 30 6.5 L30 36 Z', RED],
    ['M25 20.5 C25.9 20.5 26.4 21.1 26.4 21.8 C26.4 22.6 25.9 23.1 25 23.1 C24.2 23.1 23.7 22.6 23.7 21.8 C23.7 21.1 24.2 20.5 25 20.5 Z', 'var(--ink)'],
    ['M5 36 L35 36', null],
  ],
  // a neighbour, head and shoulders, green;
  person: [
    ['M20 5 C24 5 26.5 8 26.5 12 C26.5 16 24 19 20 19 C16 19 13.5 16 13.5 12 C13.5 8 16 5 20 5 Z', GREEN],
    ['M7 36 C7 28.5 12.5 23.5 20 23.5 C27.5 23.5 33 28.5 33 36 Z', GREEN],
  ],
  // a window, blue, its cross and sill;
  window: [
    ['M9 5 L31 5 L31 34 L9 34 Z', BLUE],
    ['M20 5 L20 34 M9 19.5 L31 19.5 M5.5 34.5 L34.5 34.5', null],
  ],
  // a pen's nib, green;
  nib: [
    ['M20 4 L29.5 18 L24.5 35 L15.5 35 L10.5 18 Z', GREEN],
    ['M20 21 L20 35 M20 17 C21.1 17 21.7 17.8 21.7 18.7 C21.7 19.6 21.1 20.4 20 20.4 C18.9 20.4 18.3 19.6 18.3 18.7 C18.3 17.8 18.9 17 20 17 Z', null],
  ],
  // a letter, blue, its flap drawn.
  letter: [
    ['M5 10 L35 10 L35 30.5 L5 30.5 Z', BLUE],
    ['M5 10 L20 22 L35 10', null],
  ],
  // F: a treble clef, in ink, with a red dot.
  F: [
    ['M21.5 37 C17.5 38 15.5 34 18.5 32.5 C21.5 31 23.5 35 21 36.5 M20 33 L22.5 4 C26.5 6.5 26.5 12.5 22 16.5 C14.5 22.5 11 27 13.5 31 C16.5 35.5 27 34.5 27.5 27.5 C28 21.5 19.5 20 17.5 25.5', null],
    ['M21 35.6 C21.8 35.6 22.3 35.1 22.3 34.4 C22.3 33.7 21.8 33.2 21 33.2 C20.2 33.2 19.7 33.7 19.7 34.4 C19.7 35.1 20.2 35.6 21 35.6 Z', RED],
  ],
}

function Note({ on, size = 22, icon = 'D', ink }) {
  const parts = ICONS[icon]
  // A alone is drawn in red ink, the others in ink with their colours.
  const stroke = ink ?? (icon === 'A' ? 'var(--red)' : 'var(--ink)')
  return (
    <span className={`go-note-icon${on ? ' go-note-icon--on' : ''}`} style={{ width: size, height: size }} aria-hidden="true">
      {Array.from({ length: FRAMES }, (_, f) => (
        <svg key={f} className="ge-frame" style={{ '--f': f }} viewBox="0 0 40 40" fill="none">
          {parts.map(([d, fill], k) => (
            <path key={k} d={f === 0 ? d : jitter(d, 40 + f * 13 + k * 5)} fill={fill ?? 'none'} stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      ))}
    </span>
  )
}

// The playlist (not wired to any music yet: a click switches it on and
// off), in three forms: a text link with its note ('link'), the note alone
// ('icon'), or the note with a short word ('short').
// The play triangle, drawn, in the words' colour.
const PlayMark = () => (
  <svg className="go-pl-play" viewBox="0 0 12 14" fill="none" aria-hidden="true">
    <path d="M1.5 1.5 C1.2 5 1.3 9 1.6 12.6 C5 10.8 8 9 10.8 7.1 C8 5.2 4.8 3.2 1.5 1.5 Z" fill="currentColor" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
)

// The playlist, as chosen: the headphones, then its words on two lines
// closed by a play triangle (B of four; a drawn frame, a black pill and
// the headphones in a circle were turned down). Not wired to any music
// yet: a click switches it on and off.
function Playlist({ className = '', icon }) {
  const [on, setOn] = useState(false)
  return (
    <button type="button" className={`go-pl${on ? ' go-pl--on' : ''} ${className}`} onClick={() => setOn(!on)} aria-pressed={on}>
      <Note on={on} icon={icon} size={32} />
      <span>
        {on ? 'Couper la playlist' : <>Écouter la playlist<br />de The Neighbor</>}
        <PlayMark />
      </span>
    </button>
  )
}


// The playlist and the word on accounts, as chosen (C of four): the
// title's asterisk sends to a footnote ("réservé aux voisins"), the
// playlist a small link at the top left. (A, a faint line at the foot, B,
// the note alone in the corner and "Se connecter pour jouer", and D, one
// small line under the title, were turned down.)

// « Connectez-vous pour jouer », left of the title, set as the playlist is
// at its right: an icon, two lines, the play triangle. It opens the account
// panel. (It stood at the foot, « Réservé aux voisins — se connecter ».)
// Its icon is a neighbour, head and shoulders (C of six; a key, a door, a
// window, a nib and a letter were tried and stay in ICONS for now).

function SignInSide({ icon }) {
  return (
    <button type="button" className="go-pl go-pl-side go-signin-side" onClick={openAccount}>
      <Note icon={icon} size={32} />
      <span>
        Connectez-vous
        <br />
        pour jouer
        <PlayMark />
      </span>
    </button>
  )
}

export default function GamesOptionsPage() {
  return (
    <main className="main go">
      {/* The title; « Connectez-vous pour jouer » at its left, the playlist
          at its right, both level with it. */}
      <div className="go-title-row">
        <SignInSide icon="person" />
        <h2 className="page-title">Jeux</h2>
        <Playlist className="go-pl-side" icon="D" />
      </div>
      <OptionE doodles="colour" />
    </main>
  )
}
