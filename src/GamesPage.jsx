import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { TRACKS, getState, next, pause, play, subscribe } from './playlist'
import { Link, useParams } from 'react-router-dom'
import { openAccount } from './commentsData'
import './PageTitle.css'
import Rule from './Rule'
import DrawnNumeral from './DrawnNumeral'
import Arrow from './Arrow'
import './GamesPage.css'

// The Games page, /:lang/games (while GAMES_OPEN, sections.js): « Jeux »,
// « Connectez-vous pour jouer » left of it and the playlist right of it,
// each over a drawn line, then the two weekly games written by the
// neighbours together, the Cadavre en vers on the left and the Cadavre en
// prose on the right, either side of a standing drawn line, with doodles
// round them. In French only for now; nothing opens yet. (Chosen of
// several set-ups: two drawn cards, the page split in two with the names
// large, folded sheets, numbered like the Manifesto; this is E, in plain
// columns.)


const GAMES = [
  {
    n: 'I',
    name: 'Cadavre en Vers',
    // Each has its own page (GamePage.jsx).
    path: 'vers',
    short: 'en vers',
    rule: 'Un vers chacun, à la suite des autres.',
    week: '9 vers sur 14',
    people: '9 voisins y ont écrit cette semaine',
    ends: 'Dévoilé dimanche',
    teaser: '« … et la Seine emporte les lampes du soir »',
    folds: ['Claire', 'Tom', 'Inès', 'Paul', 'Sofia', 'Marc', 'Léa', 'Hugo'],
  },
  {
    n: 'II',
    name: 'Cadavre en Prose',
    path: 'prose',
    short: 'en prose',
    rule: 'Une phrase chacun, à la suite des autres.',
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

// The doodles the page draws now: a string is one line filled with the
// doodle's colour; a list is its parts, each [path, 'fill' (the doodle's
// colour), 'ink' or null (no fill)].
const MORE_SHAPES = {
  eye: [
    ['M3 20 C10 9 30 9 37 20 C30 31 10 31 3 20 Z', null],
    ['M20 14 C23.5 14 26 16.5 26 20 C26 23.5 23.5 26 20 26 C16.5 26 14 23.5 14 20 C14 16.5 16.5 14 20 14 Z', 'fill'],
    ['M20 18 C21.2 18 22 18.8 22 20 C22 21.2 21.2 22 20 22 C18.8 22 18 21.2 18 20 C18 18.8 18.8 18 20 18 Z', 'ink'],
    ['M8 11 L6 7 M14 8 L13 4 M20 7 L20 3 M26 8 L27 4 M32 11 L34 7', null],
  ],
  lips: [
    ['M4 20 C9 13 15 11 20 15 C25 11 31 13 36 20 C30 29 10 29 4 20 Z', 'fill'],
    ['M4 20 C14 22.5 26 22.5 36 20', null],
  ],
  fish: [
    ['M6 20 C12 11 25 11 31 20 C25 29 12 29 6 20 Z', 'fill'],
    ['M31 20 L37 13 L37 27 Z', 'fill'],
    ['M12 18.5 C12.8 18.5 13.3 19 13.3 19.8 C13.3 20.6 12.8 21 12 21 C11.2 21 10.8 20.6 10.8 19.8 C10.8 19 11.2 18.5 12 18.5 Z', 'ink'],
    ['M18 15 C20 18 20 22 18 25', null],
  ],
  lamp: [
    ['M15 9 L25 9 L20 3.5 Z', 'ink'],
    ['M15 9 L25 9 L23 19 L17 19 Z', 'fill'],
    ['M20 19 L20 37 M15 37 L25 37 M20 25 L25 25', null],
  ],
  birds: [['M2 17 C7 13 12 14 16 19 C20 14 25 13 30 17 M22 30 C25 27.5 27.5 28 29.5 31 C31.5 28 34 27.5 38 30', null]],
  leaf: [
    ['M6 34 C5 18 17 6 35 5 C35 22 24 34 6 34 Z', 'fill'],
    ['M6 34 C14 26 22 17 30 10 M15 25 L14 18 M22 19 L28 20', null],
  ],
  flower: [
    ['M20 3.5 C24.1 3.5 27.5 6.9 27.5 11 C27.5 15.1 24.1 18.5 20 18.5 C15.9 18.5 12.5 15.1 12.5 11 C12.5 6.9 15.9 3.5 20 3.5 Z M29 12.5 C33.1 12.5 36.5 15.9 36.5 20 C36.5 24.1 33.1 27.5 29 27.5 C24.9 27.5 21.5 24.1 21.5 20 C21.5 15.9 24.9 12.5 29 12.5 Z M20 21.5 C24.1 21.5 27.5 24.9 27.5 29 C27.5 33.1 24.1 36.5 20 36.5 C15.9 36.5 12.5 33.1 12.5 29 C12.5 24.9 15.9 21.5 20 21.5 Z M11 12.5 C15.1 12.5 18.5 15.9 18.5 20 C18.5 24.1 15.1 27.5 11 27.5 C6.9 27.5 3.5 24.1 3.5 20 C3.5 15.9 6.9 12.5 11 12.5 Z', 'fill'],
    ['M20 15.5 C22.5 15.5 24.5 17.5 24.5 20 C24.5 22.5 22.5 24.5 20 24.5 C17.5 24.5 15.5 22.5 15.5 20 C15.5 17.5 17.5 15.5 20 15.5 Z', 'ink'],
  ],
  sun: [
    ['M20 13 C24 13 27 16 27 20 C27 24 24 27 20 27 C16 27 13 24 13 20 C13 16 16 13 20 13 Z', 'fill'],
    ['M20 3 L20 8 M20 32 L20 37 M3 20 L8 20 M32 20 L37 20 M8 8 L11.5 11.5 M28.5 28.5 L32 32 M32 8 L28.5 11.5 M11.5 28.5 L8 32', null],
  ],
  snail: [
    ['M9 32 C8 21 15 13 23 13 C30 13 34 18 34 24 C34 29 30 32 25 32 Z', 'fill'],
    ['M24 22 C24 20 22 19.5 21 21 C20 23 22 26 25 25 C28 24 29 20 27 17.5 M3 33 L37 33 M9 32 C6 28 5 24 6 21 M6 21 L4 16 M6 21 L9 17', null],
  ],
  lightning: 'M23 3 L10 22 L19 22 L15 37 L30 16 L21 16 Z',
  dice: [
    ['M7 9 L29 6.5 L33 30 L10 33 Z', 'fill'],
    ['M14 14 C15 14 15.6 14.6 15.6 15.4 C15.6 16.2 15 16.8 14.2 16.8 C13.4 16.8 12.8 16.2 12.8 15.4 C12.8 14.6 13.3 14 14 14 Z M20.5 18.5 C21.5 18.5 22.1 19.1 22.1 19.9 C22.1 20.7 21.5 21.3 20.7 21.3 C19.9 21.3 19.3 20.7 19.3 19.9 C19.3 19.1 19.8 18.5 20.5 18.5 Z M26.5 23 C27.5 23 28.1 23.6 28.1 24.4 C28.1 25.2 27.5 25.8 26.7 25.8 C25.9 25.8 25.3 25.2 25.3 24.4 C25.3 23.6 25.8 23 26.5 23 Z', 'ink'],
  ],
}

const BLUE = '#A9CFF0'
const GREEN = '#C3D66A'
const RED = 'var(--red)'
const YELLOW = '#F3D36B'
// A lighter red, for the pawn alone.
const LIGHT_RED = '#F2958B'

// [shape, left %, top %, size px, turn °, fill]: one large drawing a side,
// the others small round it, one colour a side, red for the verse, yellow
// for the prose (the birds in ink). Chosen 2026-12-11 of six sets of
// drawings, six placings and five pairs of colours; a theme a game (night /
// day, water / earth, dream / house) was turned down. (Before them, a cloud,
// a moon, sparkles, stars, hearts and a speech bubble in three colours.)
const DOODLES = [
  [
    ['lamp', 12, 62, 150, 0, RED],
    ['birds', 62, 14, 88, 0, null],
    ['sparkle', 42, 90, 30, 0, RED],
    ['eye', 74, 82, 70, -6, RED],
    ['lips', 88, 36, 44, 8, RED],
    ['leaf', 14, 18, 48, -20, RED],
  ],
  [
    ['sun', 86, 22, 110, 0, YELLOW],
    ['snail', 70, 72, 64, 0, YELLOW],
    ['dice', 18, 18, 48, 10, YELLOW],
    ['lightning', 12, 70, 66, -8, YELLOW],
    ['fish', 44, 90, 54, 6, YELLOW],
    ['flower', 60, 10, 38, 0, YELLOW],
  ],
]

// On phones, where each game has the screen's width and less height: the
// same doodles, as [left %, top %, scale], kept clear of the words.
const PHONE_PLACES = [
  [
    [80, 70, 0.45],
    [60, 12, 0.65],
    [40, 88, 0.65],
    [16, 84, 0.65],
    [88, 16, 0.65],
    [14, 14, 0.65],
  ],
  [
    [84, 16, 0.6],
    [78, 84, 0.65],
    [14, 16, 0.65],
    [12, 82, 0.65],
    [46, 90, 0.65],
    [52, 10, 0.65],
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

// A doodle's lines: [path, paint], from SHAPES (one line in its colour) or
// MORE_SHAPES.
function partsOf(shape) {
  const s = MORE_SHAPES[shape] ?? SHAPES[shape]
  return typeof s === 'string' ? [[s, 'fill']] : s
}

// `ink` draws every doodle in ink alone, without the colours. Both sides'
// doodles come up together, one by one on each side at the same pace.
function Doodles({ set, ink, offset = 0, phone = [] }) {
  return (
    <span className="ge-doodles" aria-hidden="true">
      {set.map(([shape, left, top, size, turn, fill], i) => (
        <span
          key={i}
          className="ge-doodle"
          style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, '--turn': `${turn}deg`, '--pop': `${i * 0.08}s`, '--tx': 50 - left, '--ty': 45 - top, '--pl': `${phone[i]?.[0] ?? left}%`, '--pt': `${phone[i]?.[1] ?? top}%`, '--ps': phone[i]?.[2] ?? 0.65 }}
        >
          {Array.from({ length: FRAMES }, (_, f) => (
            <svg key={f} className="ge-frame" style={{ '--f': f }} viewBox="0 0 40 40" fill="none">
              {partsOf(shape).map(([d, paint], k) => (
                <path
                  key={k}
                  d={f === 0 ? d : jitter(d, i * 7 + f * 13 + k * 5 + offset)}
                  fill={paint === 'ink' ? 'var(--ink)' : paint === 'fill' && !ink && fill ? fill : 'none'}
                  stroke="var(--ink)"
                  strokeWidth={shape === 'dot' ? 3 : 2.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
          ))}
        </span>
      ))}
    </span>
  )
}

// The phone menu's doodles (PhoneMenu.jsx): the two games' drawings mixed,
// the red ones and the yellow round the menu's links, in its margins, as
// [shape, left %, top %, size px, turn °, fill].
// The menu's four doodles, in a zigzag down the sides, left and right in
// turn (B of four placements on 2026-12-14, the sun, leaf and snail then
// moved round; nine came first, too many).
const MENU_DOODLES = [
  ['sun', 13, 12, 60, 0, YELLOW],
  ['snail', 87, 30, 38, 0, YELLOW],
  ['lamp', 15, 55, 70, 0, RED],
  ['leaf', 81, 80, 34, 15, RED],
]

export function MenuDoodles() {
  return <Doodles set={MENU_DOODLES} offset={40} />
}

// Some of the menu's doodles, placed anew, as [shape, left %, top %, size
// px, turn °]; each keeps the menu's colour: the account panel's motifs
// (AccountHome.jsx).
export function SomeMenuDoodles({ places }) {
  const all = [...MENU_DOODLES, ...DOODLES.flat()]
  const set = places.map(([shape, ...rest]) => [shape, ...rest, all.find((d) => d[0] === shape)?.[5]])
  return <Doodles set={set} offset={60} />
}

// A game's half: a link to its page once it has one.
function Half({ to, children }) {
  return to ? (
    <Link className="ge-half ge-half--plain" to={to}>
      {children}
    </Link>
  ) : (
    <a className="ge-half ge-half--plain" href="#" onClick={(e) => e.preventDefault()}>
      {children}
    </a>
  )
}

// E: A without its frames and labels: two columns, the name, the rule,
// "Jouer"; one standing drawn line between them.
// `teaser` adds the last words left open, `big` sets the name large in
// NeighborFont, `people` says how many neighbours wrote this week.
function OptionE({ teaser, big, people, doodles, playLabel, sets = DOODLES }) {
  const { lang } = useParams()
  return (
    <div className="ge-split ge-plain">
      {GAMES.map((g, i) => (
        <Half key={g.name} to={g.path && `/${lang}/games/${g.path}`}>
          {doodles && <Doodles set={sets[i]} ink={doodles === 'ink'} offset={i * sets[0].length} phone={PHONE_PLACES[i]} />}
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
          {/* On phones, where the games stand one above the other: a line
              across between them. */}
          {i === 0 && <Rule className="ge-split-hline" />}
        </Half>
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
  // D: headphones, their cups yellow, as the prose side (blue, green, then red, first).
  D: [
    ['M7 25 C6 14 12 6 20 6 C28 6 34 14 33 25', null],
    ['M5 23 C5 21 7 20 9.5 20.5 L11.5 21 L11 33 L9 33.5 C6.5 34 5 32 5 30 Z', YELLOW],
    ['M35 23 C35 21 33 20 30.5 20.5 L28.5 21 L29 33 L31 33.5 C33.5 34 35 32 35 30 Z', YELLOW],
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
  // a neighbour, head and shoulders, red, as the verse side;
  person: [
    ['M20 5 C24 5 26.5 8 26.5 12 C26.5 16 24 19 20 19 C16 19 13.5 16 13.5 12 C13.5 8 16 5 20 5 Z', RED],
    ['M7 36 C7 28.5 12.5 23.5 20 23.5 C27.5 23.5 33 28.5 33 36 Z', RED],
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
  // For « Connectez-vous pour jouer », as chosen (2026-12-11), in red as
  // the verse side beside it: a pawn. (The neighbour above, a letterbox,
  // the building's bell plate, a building, a keyhole and a ticket were
  // turned down.)
  pawn: [
    ['M20 4.5 C23.2 4.5 25.3 6.8 25.3 9.8 C25.3 12.8 23.2 15 20 15 C16.8 15 14.7 12.8 14.7 9.8 C14.7 6.8 16.8 4.5 20 4.5 Z', LIGHT_RED],
    ['M17.5 17 L22.5 17 C22.5 23 25 27.5 27.5 30.5 L12.5 30.5 C15 27.5 17.5 23 17.5 17 Z', LIGHT_RED],
    ['M9.5 30.5 L30.5 30.5 L31 35.5 L9 35.5 Z', LIGHT_RED],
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
// `page`: the page it stands over (Layout.jsx passes the address); when it
// changes, the headphones give a little hop, the page changing under them.
// It plays the paper's playlist (playlist.js): one player for the whole
// visit, so the music goes on from the Games page to a game's own and back.
// While it plays, the track in course shows under it, with a way to the next.
export function Playlist({ className = '', icon = 'D', page }) {
  const { playing: on, index } = useSyncExternalStore(subscribe, getState)
  const track = TRACKS[index]
  const [hop, setHop] = useState(0)
  const first = useRef(page)
  useEffect(() => {
    if (page === first.current) return
    first.current = null
    setHop((n) => n + 1)
  }, [page])
  return (
    <>
      <button type="button" className={`go-pl${on ? ' go-pl--on' : ''}${hop ? ` go-pl--hop${hop % 2}` : ''} ${className}`} onClick={() => (on ? pause() : play())} aria-pressed={on}>
        <Note on={on} icon={icon} size={32} />
        <span>
          {on ? (
            <>
              Couper la playlist
              <PlayMark />
              {/* The track in course, on the second line, where « de The
                  Neighbor » stands while it is off. */}
              <span className="go-pl-track" aria-live="polite">
                {track ? (
                  <>
                    {track.title}
                    {track.artist && <> — {track.artist}</>}
                  </>
                ) : (
                  'Pas encore de morceaux'
                )}
              </span>
            </>
          ) : (
            <>
              Écouter la playlist<br />de The Neighbor
              <PlayMark />
            </>
          )}
        </span>
        {/* A drawn line under it. */}
        <Rule className="go-pl-rule" />
      </button>
      {on && TRACKS.length > 1 && (
        <button type="button" className="go-pl-next" onClick={next}>
          Suivant
        </button>
      )}
    </>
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
// Its icon is a pawn (the neighbour, head and shoulders, came first; a key,
// a door, a window, a nib and a letter were tried and stay in ICONS).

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
      <Rule className="go-pl-rule" />
    </button>
  )
}

export default function GamesPage() {
  return (
    <main className="main go">
      {/* The title; « Connectez-vous pour jouer » at its left, the playlist
          at its right, both level with it. */}
      <div className="go-title-row">
        <SignInSide icon="pawn" />
        <h2 className="page-title">Jeux</h2>
        {/* The playlist stands here, level with the title, but is drawn by
            Layout.jsx, so that it stays put on the games' own pages. */}
      </div>
      <OptionE doodles="colour" />
    </main>
  )
}
