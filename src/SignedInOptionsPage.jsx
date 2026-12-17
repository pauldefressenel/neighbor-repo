import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import DrawnFrame from './DrawnFrame'
import Arrow from './Arrow'
import { SomeMenuDoodles } from './GamesPage'
import AccountHome from './AccountHome'
import { AccountContext } from './account'
import './AccountDrawer.css'
import './AccountPanel.css'
import './SignedInOptionsPage.css'

// TEMPORARY: the account panel signed in, on wide screens,
// /:lang/signed-in-options. The letters left after A, B, E, H and I went;
// made-up neighbour, nothing on it saves or clicks through.
// Delete this file, its CSS and its route once one is chosen (and only
// when asked).

const W = {
  fr: {
    name: 'Clara',
    full: 'Clara Martin',
    country: 'France',
    email: 'clara.martin@exemple.fr',
    since: 'déc. 2026',
    profile: 'Mon profil',
    edit: 'Modifier',
    letter: 'La lettre du Neighbor',
    yes: 'Oui',
    no: 'Non',
    password: 'Mot de passe',
    change: 'Changer',
    signOut: 'Se déconnecter',
    remove: 'Supprimer mon compte',
    names: 'Nom',
    countryLabel: 'Pays',
    emailLabel: 'E-mail',
    youCan: 'En tant que voisine, vous pouvez :',
    gives: 'Votre compte vous donne',
    commentsTitle: 'Commentaires',
    commentsVerb: 'Lire et commenter les textes',
    commentsCount: '0 commentaire pour l’instant',
    lastComment: '',
    gamesTitle: 'Jeux',
    gamesVerb: 'Jouer aux jeux The Neighbor',
    games: 'Cadavre en vers · Cadavre en prose',
    play: 'Jouer',
    see: 'Voir',
    read: 'Lire',
    letterTitle: 'La lettre',
    letterVerb: 'Recevoir la newsletter',
    letterNote: 'Une lettre par mois, avec les nouveaux textes.',
    myAccount: 'Mon compte',
    shortComment: 'Commenter',
    or: 'ou',
    clickOn: 'Cliquer dessus',
    newPassword: 'Nouveau mot de passe',
    save: 'Enregistrer',
    firstNameLabel: 'Prénom',
    last: 'Martin',
    tapToChange: 'cliquer pour changer',
    drawings: 'Motifs',
    pickTwo: 'deux au choix',
    back: 'Retour',
    editProfile: 'modifier',
    exquisite: 'cadavre exquis',
    zeroComments: '0 commentaire',
    commentTexts: 'Lire et commenter',
    playGames: 'Les jeux',
    shortPlay: 'Jouer',
    shortLetter: 'La newsletter',
    shortCount: '0 pour l’instant',
    shortGames: 'vers ou prose',
    letterSub: 'Une par mois',
    myProfileCaps: 'Mon profil',
    canDo: 'Ce que vous pouvez faire',
  },
  en: {
    name: 'Clara',
    full: 'Clara Martin',
    country: 'France',
    email: 'clara.martin@example.com',
    since: 'Dec. 2026',
    profile: 'My profile',
    edit: 'Edit',
    letter: 'Receive the newsletter',
    yes: 'Yes',
    no: 'No',
    password: 'Password',
    change: 'Change',
    signOut: 'Sign out',
    remove: 'Delete my account',
    names: 'Last name',
    countryLabel: 'Country',
    emailLabel: 'E-mail',
    youCan: 'As a neighbor, you can:',
    gives: 'Your account gives you',
    commentsTitle: 'Comments',
    commentsVerb: 'Read and comment on the pieces',
    commentsCount: '0 comments so far',
    lastComment: '',
    gamesTitle: 'Games',
    gamesVerb: 'Play The Neighbor games',
    games: 'Exquisite verse · Exquisite prose',
    play: 'Play',
    see: 'See',
    read: 'Read',
    letterTitle: 'The newsletter',
    letterVerb: 'Get the newsletter',
    letterNote: 'One letter a month, with the new pieces.',
    myAccount: 'My account',
    shortComment: 'Comment',
    or: 'or',
    clickOn: 'Click on them',
    newPassword: 'New password',
    save: 'Save',
    firstNameLabel: 'First name',
    last: 'Martin',
    tapToChange: 'click to change',
    drawings: 'Motifs',
    pickTwo: 'pick two',
    back: 'Back',
    editProfile: 'edit',
    exquisite: 'exquisite corpse',
    zeroComments: '0 comments',
    commentTexts: 'Read and comment',
    playGames: 'The games',
    shortPlay: 'Play',
    shortLetter: 'The newsletter',
    shortCount: '0 so far',
    shortGames: 'verse or prose',
    letterSub: 'One a month',
    myProfileCaps: 'My profile',
    canDo: 'What you can do',
  },
}

function Bubble({ children }) {
  return (
    <div className="sio-bubble">
      <DrawnFrame tail={34} />
      {children}
    </div>
  )
}

function YesNo({ w, caps = true, sep = '/', lower = false }) {
  return (
    <span className="account-choice">
      <span className="account-choice-item">
        <button type="button" className={caps ? 'section-link section-link--active' : 'sio-word sio-word--on'}>{lower ? w.yes.toLowerCase() : w.yes}</button>
      </span>
      <span className="account-choice-item">
        <span className="account-choice-slash">{sep}</span>
        <button type="button" className={caps ? 'section-link' : 'sio-word'}>{lower ? w.no.toLowerCase() : w.no}</button>
      </span>
    </span>
  )
}

// C: « Mon profil », opened from V: a back arrow to V, the title, then
// what the account holds, written out, each label in small capitals over
// its value, « Modifier » and « Changer » the ways to change them. The
// letter, signing out and deleting stay in V.
// The five drawings a neighbour may pick from, for their panel.
const DRAWINGS = ['sun', 'snail', 'lamp', 'leaf', 'flower']
// For M and N: five pairs ready made.
const PAIRS = [['sun', 'snail'], ['lamp', 'leaf'], ['flower', 'sun'], ['snail', 'lamp'], ['leaf', 'flower']]

const Drawing = ({ shape, size = 26 }) => <SomeMenuDoodles key={shape} places={[[shape, 50, 50, size, 0]]} />

// The next of the five after `shape`, skipping `other`, forwards or back.
const nextDrawing = (shape, other, step = 1) => {
  let i = DRAWINGS.indexOf(shape)
  do i = (i + step + DRAWINGS.length) % DRAWINGS.length
  while (DRAWINGS[i] === other)
  return DRAWINGS[i]
}

// How the drawings are picked, one way per letter:
// row: the five in a row, the two picked in colour, the others faint; a
//   third picked takes the place of the older.
// slots: the two shown, each between drawn chevrons that turn it to the
//   next of the five.
// pairs: five pairs ready made, one picked.
// shuffle: the two shown and « Changer », which gives the next pair.
// tap: the two shown; a click on one turns it to the next.
// The two motifs, each turned by a click on it. At the right, « Changer »,
// which is no button: with the pointer on the motifs or on it, it becomes
// « Cliquer dessus ».
function TapPicker({ w, cue, chosen, setChosen }) {
  const [a, b] = chosen
  // The hover is left to CSS (`:hover` on the row), which holds while a
  // motif is pressed and changes.
  return (
    <dd className={`sio-c-drawings sio-c-spread sio-c-cue-${cue} sio-c-tapzone`}>
      <span className="sio-c-two">
        <button type="button" className="sio-c-drawing sio-c-drawing--on" onClick={() => setChosen([nextDrawing(a, b), b])}><Drawing shape={a} size={30} /></button>
        <button type="button" className="sio-c-drawing sio-c-drawing--on" onClick={() => setChosen([a, nextDrawing(b, a)])}><Drawing shape={b} size={30} /></button>
      </span>
      <svg className="sio-c-pointhead" viewBox="0 0 10 12" aria-hidden="true">
        <path d="M 8.5 1.5 C 6 3.5, 3.5 5, 1.5 6 C 3.5 7, 6 8.6, 8.8 10.5" />
      </svg>
      <svg className="sio-c-pointto" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
        <path d="M 99 6.5 C 70 5, 40 7.5, 2 6" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="sio-c-changeword">
        <span className="sio-c-cw-rest">{w.change}</span>
        <span className="sio-c-cw-over">{w.clickOn}</span>
      </span>
    </dd>
  )
}

function Picker({ w, how, chosen, setChosen, cue = 'text' }) {
  const [a, b] = chosen
  if (how === 'slots') {
    return (
      <dd className="sio-c-drawings sio-c-slots">
        {[0, 1].map((k) => (
          <span key={k} className="sio-c-slot">
            <button type="button" className="sio-c-turn" aria-label="‹" onClick={() => setChosen(k ? [a, nextDrawing(b, a, -1)] : [nextDrawing(a, b, -1), b])}><Arrow /></button>
            <span className="sio-c-drawing sio-c-drawing--on"><Drawing shape={chosen[k]} size={30} /></span>
            <button type="button" className="sio-c-turn sio-c-turn--next" aria-label="›" onClick={() => setChosen(k ? [a, nextDrawing(b, a)] : [nextDrawing(a, b), b])}><Arrow /></button>
          </span>
        ))}
      </dd>
    )
  }
  if (how === 'pairs') {
    return (
      <dd className="sio-c-drawings sio-c-pairs">
        {PAIRS.map((p) => {
          const on = p[0] === a && p[1] === b
          return (
            <button key={p.join()} type="button" className={`sio-c-pair${on ? ' sio-c-pair--on' : ''}`} aria-pressed={on} onClick={() => setChosen(p)}>
              <span className="sio-c-drawing"><Drawing shape={p[0]} size={20} /></span>
              <span className="sio-c-drawing"><Drawing shape={p[1]} size={20} /></span>
            </button>
          )
        })}
      </dd>
    )
  }
  if (how === 'shuffle') {
    const i = PAIRS.findIndex((p) => p[0] === a && p[1] === b)
    return (
      <dd className="sio-c-drawings sio-c-spread">
        <span className="sio-c-two">
          <span className="sio-c-drawing sio-c-drawing--on"><Drawing shape={a} size={30} /></span>
          <span className="sio-c-drawing sio-c-drawing--on"><Drawing shape={b} size={30} /></span>
        </span>
        <button type="button" className="section-link" onClick={() => setChosen(PAIRS[(i + 1) % PAIRS.length])}>{w.change}</button>
      </dd>
    )
  }
  if (how === 'tap') return <TapPicker w={w} cue={cue} chosen={chosen} setChosen={setChosen} />

  return (
    <dd className="sio-c-drawings">
      {DRAWINGS.map((shape) => (
        <button
          key={shape}
          type="button"
          className={`sio-c-drawing${chosen.includes(shape) ? ' sio-c-drawing--on' : ''}`}
          aria-pressed={chosen.includes(shape)}
          onClick={() => setChosen((c) => (c.includes(shape) ? c : [c[1], shape]))}
        >
          <Drawing shape={shape} />
        </button>
      ))}
    </dd>
  )
}

// How the profile is changed, one way per letter (`edit`):
// first: « Modifier » on the first name's line, opening all three.
// each: « Modifier » on each line that can change.
// top: one « Modifier » over the fiche; a click turns the three into
//   fields on drawn lines, and it says « Enregistrer ».
// inline: the three always fields on drawn lines, typed into directly.
// hover: nothing at rest; « Modifier » comes at a line's right under the
//   pointer.
// A word that changes (« Modifier » to « Enregistrer » and back), in
// one of several ways (`WordMode`, per letter):
// fade: the old word fades out, then the new one fades in, in place.
// roll: the old word rolls up out of sight as the new one rolls up in.
// letters: the new word's letters come in one after the other.
// blur: the old word blurs away, the new one comes into focus.
const WordMode = createContext('fade')

function Swap({ text }) {
  const mode = useContext(WordMode)
  const [shown, setShown] = useState(text)
  const [old, setOld] = useState(null)
  if (text !== shown) {
    setOld(shown)
    setShown(text)
  }
  useEffect(() => {
    if (old == null) return
    const timer = setTimeout(() => setOld(null), 450)
    return () => clearTimeout(timer)
  }, [old])
  return (
    <span className={`sio-wd sio-wd-${mode}`}>
      {old != null && <span key={`o-${old}`} className="sio-wd-old" aria-hidden="true">{old}</span>}
      <span key={`n-${shown}`} className={`sio-wd-new${old != null ? ' sio-wd-new--in' : ''}`}>
        {mode === 'letters' && old != null
          ? [...shown].map((ch, i) => <span key={i} style={{ '--i': i }}>{ch}</span>)
          : shown}
      </span>
    </span>
  )
}

function Field({ value, type = 'text', placeholder, short = false }) {
  const [text, setText] = useState(value)
  return (
    <span className={`sio-c-field${short ? ' sio-c-field--short' : ''}`}>
      <input type={type} value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)} />
    </span>
  )
}

function C({ w, onBack, chosen = [], setChosen, picker = 'row', cue, edit = 'first' }) {
  const [editing, setEditing] = useState(false)
  // The password: « Changer » opens a field for the new one in its place.
  const [pw, setPw] = useState(false)
  const fields = edit === 'inline' || (edit === 'top' && editing)
  const link = (on) => (on ? <button type="button" className="section-link sio-c-edit">{w.edit}</button> : null)
  const row = (label, value, mine) => (
    <div className={edit === 'hover' && mine ? 'sio-c-hoverrow' : undefined}>
      <dt className={edit === 'top' && label === w.firstNameLabel ? 'sio-c-dt-edit' : undefined}>
        {label}
        {edit === 'top' && label === w.firstNameLabel && (
          <button type="button" className="section-link sio-c-edit" onClick={() => setEditing((e) => !e)}><Swap text={editing ? w.save : w.edit} /></button>
        )}
      </dt>
      <dd>
        {fields && mine ? <Field value={value} /> : value}
        {link((edit === 'each' || edit === 'hover') && mine)}
        {edit === 'first' && label === w.firstNameLabel && link(true)}
      </dd>
    </div>
  )
  return (
    <div className={`account-panel-form sio-c sio-c-edit-${edit}`}>
      <div className="sio-c-top">
        <button type="button" className="sio-c-back" onClick={onBack} aria-label={w.back}><Arrow /></button>
        <p className="sio-b-name">{w.name}</p>
      </div>
      <dl className="sio-c-list">
        {row(w.firstNameLabel, w.name, true)}
        {row(w.names, w.last, true)}
        {row(w.countryLabel, w.country, true)}
        <div><dt>{w.emailLabel}</dt><dd className="sio-c-email">{w.email}</dd></div>
        <div>
          <dt>{w.password}</dt>
          <dd>
            {pw ? <Field value="" type="password" short /> : '••••••••'}
            <button type="button" className="section-link sio-c-edit" onClick={() => setPw((v) => !v)}><Swap text={pw ? w.save : w.change} /></button>
          </dd>
        </div>
        <div>
          <dt>{w.drawings}</dt>
          <Picker w={w} how={picker} chosen={chosen} setChosen={setChosen} cue={cue} />
        </div>
      </dl>
    </div>
  )
}

function Caps({ children, sub, red = false, go = false }) {
  return (
    <div className="sio-s-item">
      <button type="button" className={`section-link${red ? ' sio-s-red' : ''}${go ? ' sio-v-go' : ''}`}>
        {children}
        {go && <span className="sio-v-arrow" aria-hidden="true"><Arrow /></span>}
      </button>
      {sub && <p className="sio-s-sub">{sub}</p>}
    </div>
  )
}

function DFoot({ w }) {
  return (
    <>
      <button type="button" className="section-link sio-d-item sio-out">{w.signOut}</button>
      <button type="button" className="sio-c-remove sio-d-remove">{w.remove}</button>
    </>
  )
}

// V: centred, in the nav's capitals: the name, « Mon profil », then the
// games, reading and commenting, the newsletter, each with a grey line
// under it; under the pointer the name turns red and a chevron comes in.
// The two motifs can be picked up and put anywhere in the panel; where
// they are is kept by the Panel (`spots`, in % of the panel).
const SPOTS = [[16, 33], [90, 79]]

function useDragMotifs(ref, spots, setSpots) {
  useEffect(() => {
    const box = ref.current
    if (!box || !setSpots) return
    const down = (e) => {
      const el = e.target.closest('.ge-doodle')
      if (!el || !box.contains(el)) return
      const i = [...box.querySelectorAll('.ge-doodles > .ge-doodle')].indexOf(el)
      if (i < 0) return
      e.preventDefault()
      const r = box.getBoundingClientRect()
      const start = { x: e.clientX, y: e.clientY, left: parseFloat(el.style.left), top: parseFloat(el.style.top) }
      el.classList.add('sio-dragging')
      el.setPointerCapture(e.pointerId)
      const clamp = (v) => Math.min(100, Math.max(0, v))
      let at = [start.left, start.top]
      const move = (ev) => {
        at = [clamp(start.left + ((ev.clientX - start.x) / r.width) * 100), clamp(start.top + ((ev.clientY - start.y) / r.height) * 100)]
        el.style.left = `${at[0]}%`
        el.style.top = `${at[1]}%`
      }
      const up = () => {
        el.classList.remove('sio-dragging')
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerup', up)
        el.removeEventListener('pointercancel', up)
        setSpots((old) => old.map((s, k) => (k === i ? at : s)))
      }
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerup', up)
      el.addEventListener('pointercancel', up)
    }
    box.addEventListener('pointerdown', down)
    return () => box.removeEventListener('pointerdown', down)
  }, [ref, setSpots])
}

function V({ w, onProfile, bare = false, doodles = false, left = false, chosen = ['sun', 'snail'], spots = SPOTS, setSpots }) {
  const sub = (text) => (bare ? undefined : text)
  const ref = useRef(null)
  useDragMotifs(ref, spots, setSpots)
  return (
    <div ref={ref} className={`account-panel-form sio-d sio-s sio-v${bare ? ' sio-v--bare' : ''}${left ? ' sio-v--left' : ''}`}>
      {doodles && <SomeMenuDoodles key={chosen.join()} places={[[chosen[0], ...spots[0], 52, 0], [chosen[1], ...spots[1], 44, 0]]} />}
      <p className="sio-b-name">{w.name}</p>
      <div className="sio-v-first" onClick={onProfile}><Caps go sub={sub(w.editProfile)}>{w.profile}</Caps></div>
      <div className="sio-v-next" />
      <Caps go sub={sub(w.exquisite)}>{w.playGames}</Caps>
      <Caps go sub={sub(w.zeroComments)}>{w.commentTexts}</Caps>
      {bare ? (
        <div className="sio-s-item sio-s-inline">
          <button type="button" className="section-link">{w.shortLetter}</button>
          <span className="sio-s-sub"><YesNo w={w} caps={false} sep={w.or} lower /></span>
        </div>
      ) : (
        <div className="sio-s-item">
          <button type="button" className="section-link">{w.shortLetter}</button>
          <p className="sio-s-sub"><YesNo w={w} caps={false} sep={w.or} lower /></p>
        </div>
      )}
      <div className="sio-v-foot"><DFoot w={w} /></div>
    </div>
  )
}

// V as the panel works: « Mon profil » opens C in its place, C's arrow
// comes back. Each letter changes from one to the other in its own way
// (`mode`, styled in SignedInOptionsPage.css); the bubble's height eases
// to the new one in all of them. While it changes, the view going stays
// on the page, laid over, for its way out.
const MODES = {
  // A: the view going fades out sliding away, then the new one fades in
  // from the other side.
  slide: 420,
  // B: the two cross-fade where they stand.
  fade: 380,
  // D: the new one pushes the old one out, side by side, as a phone's
  // screens do.
  push: 450,
  // E: the bubble's leaf turns over, the old view on its front, the new
  // one on its back.
  flip: 520,
  // F: the old one sinks away, the new one rises, as the lists build up.
  rise: 480,
  // G: the old one fades whole; the new one's lines come in one after
  // the other, as the phone menu's names do.
  stagger: 620,
}

function Panel({ w, mode = 'slide', picker, cue, edit, start = false, ...more }) {
  const [profile, setProfile] = useState(start)
  // The two drawings shown; a third picked takes the place of the older.
  const [chosen, setChosen] = useState(['sun', 'snail'])
  const [spots, setSpots] = useState(SPOTS)
  const [prev, setPrev] = useState(null)
  const [dir, setDir] = useState(1)
  const [n, setN] = useState(0)
  const inner = useRef(null)
  const [height, setHeight] = useState(null)

  useLayoutEffect(() => {
    const el = inner.current
    if (!el) return
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [profile])

  useEffect(() => {
    if (prev == null) return
    const timer = setTimeout(() => setPrev(null), MODES[mode])
    return () => clearTimeout(timer)
  }, [prev, mode, n])

  const view = (isProfile) =>
    isProfile ? <C w={w} onBack={() => go(false)} chosen={chosen} setChosen={setChosen} picker={picker} cue={cue} edit={edit} /> : <V w={w} onProfile={() => go(true)} chosen={chosen} spots={spots} setSpots={setSpots} {...more} />

  function go(to) {
    if (to === profile) return
    setDir(to ? 1 : -1)
    setN((k) => k + 1)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setProfile(to)
    setPrev(profile)
    setProfile(to)
  }

  return (
    <>
      <div className={`sio-swap sio-t-${mode}`} style={{ ...(height != null ? { height } : null), '--dir': dir }}>
        {prev != null && (
          <div key={`out-${n}`} className="sio-swap-view sio-going" aria-hidden="true">{view(prev)}</div>
        )}
        <div ref={inner} key={`in-${n}`} className={`sio-swap-view${n ? ' sio-coming' : ''}`}>{view(profile)}</div>
      </div>
    </>
  )
}

const OPTIONS = {
  // A: V with two motifs, opening C (« Mon profil »), its lines coming in
  // one after the other; « Modifier », level with « Prénom », turns the
  // first name, name and country into fields; « Changer » opens the
  // password's; a changing word fades out, then the new one in.
  A: (p) => <WordMode.Provider value="fade"><Panel {...p} mode="stagger" doodles picker="tap" cue="text" edit="top" /></WordMode.Provider>,
}

// B: the real panel (AccountHome.jsx), with a stand-in neighbour whose
// changes stay on this page.
function Real({ lang }) {
  const [member, setMember] = useState({
    id: null,
    email: 'clara.martin@exemple.fr',
    firstName: 'Clara',
    lastName: 'Martin',
    location: 'France',
    newsletter: true,
    hasPassword: true,
    motifs: { shapes: ['sun', 'leaf'], spots: [[17, 30], [84, 30]] },
  })
  const later = (v) => new Promise((done) => setTimeout(() => done(v), 600))
  const account = {
    ready: true,
    member,
    setNewsletter: (newsletter) => setMember((m) => ({ ...m, newsletter })),
    setMotifs: (motifs) => setMember((m) => ({ ...m, motifs })),
    saveDetails: (d) => {
      setMember((m) => ({ ...m, ...d }))
      return later(null)
    },
    setPassword: () => later(null),
    signOut: () => {},
    deleteAccount: () => later(null),
  }
  const w = REAL_COPY[lang] ?? REAL_COPY.en
  return (
    <AccountContext.Provider value={account}>
      <AccountHome w={w} lang={lang} />
    </AccountContext.Provider>
  )
}

const REAL_COPY = {
  fr: { profile: 'Mon profil', edit: 'Modifier', save: 'Enregistrer', firstName: 'Prénom', lastName: 'Nom', country: 'Pays', password: 'Mot de passe', changePassword: 'Changer', choose: 'Choisir', newPassword: 'Nouveau mot de passe', shortPassword: 'Le mot de passe doit faire au moins 6 caractères.', passwordSaved: 'Mot de passe enregistré.', missingName: 'Dites-nous votre prénom.', missingLastName: 'Dites-nous votre nom.', missingCountry: 'Dites-nous où vous vivez.', pickCountry: 'Choisir un pays', backToSignIn: 'Retour', signOut: 'Se déconnecter', remove: 'Supprimer mon compte', confirmRemove: 'Supprimer ?', yes: 'Oui', no: 'Non', editLower: 'modifier', games: 'Les jeux', exquisite: 'cadavre exquis', readComment: 'Lire et commenter', comments: (n) => `${n} commentaire${n > 1 ? 's' : ''}`, letterShort: 'La newsletter', or: 'ou', emailLabel: 'E-mail', motifs: 'Motifs', clickOn: 'Cliquer dessus' },
}

export default function SignedInOptionsPage() {
  const { lang } = useParams()
  const w = W[lang] ?? W.en
  return (
    <div className="sio-page">
      {Object.entries(OPTIONS).map(([letter, Option]) => (
        <section key={letter} className="sio-option">
          <p className="sio-letter">{letter}</p>
          <Bubble>
            <Option w={w} lang={lang} />
          </Bubble>
        </section>
      ))}
      <section className="sio-option">
        <p className="sio-letter">B</p>
        <div className="account-panel sio-real">
          <DrawnFrame tail={34} />
          <Real lang={lang} />
        </div>
      </section>
    </div>
  )
}
