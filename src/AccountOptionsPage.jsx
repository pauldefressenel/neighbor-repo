import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import Rule from './Rule'
import { avatarUrl, supabase } from './supabase'
import languageIcon from './languageIcons'
import './AccountOptionsPage.css'

// TEMPORARY: a comparison page of classic account designs,
// /:lang/account-options: an account link in the header, left of the
// language, and what it opens. Each option is a mock-up of the page at
// 1440px, scaled down to fit, labelled by a letter. Nothing is sent.
// Delete this file, its CSS and its route once one is chosen (and only when
// asked).

// eslint-disable-next-line react-refresh/only-export-components -- shared with PanelOptionsPage, both temporary
export const COPY = {
  fr: {
    signIn: 'Se connecter',
    account: 'Mon compte',
    title: 'Se connecter',
    newTitle: 'Créer un compte',
    email: 'Adresse e-mail',
    getCode: 'Recevoir un code',
    code: 'Code reçu par e-mail',
    codeNote: 'Un code à six chiffres vient de partir à paul@exemple.fr.',
    confirm: 'Valider',
    noAccount: 'Pas encore voisin ?',
    create: 'Créer un compte',
    firstName: 'Prénom',
    letter: 'Recevoir la lettre du Neighbor',
    letterNote: 'Les nouveaux textes et les nouvelles du journal.',
    join: 'Créer mon compte',
    hello: 'Bonjour, Paul',
    signOut: 'Se déconnecter',
    saved: 'Enregistré',
    manifesto: 'Manifeste',
    rubriques: ['A la Une', 'Essais & Critiques', 'Prose & Poésie', 'Portraits', 'Cinq toiles'],
    newsletter: 'La lettre du Neighbor',
    yes: 'Oui',
    no: 'Non',
    other: 'EN',
    signedOut: 'Déconnecté',
    signedIn: 'Connecté',
    close: 'Fermer',
  },
  en: {
    signIn: 'Sign in',
    account: 'My account',
    title: 'Sign in',
    newTitle: 'Create an account',
    email: 'E-mail address',
    getCode: 'Get a code',
    code: 'Code sent by e-mail',
    codeNote: 'A six-digit code is on its way to paul@example.com.',
    confirm: 'Confirm',
    noAccount: 'Not a neighbor yet?',
    create: 'Create an account',
    firstName: 'First name',
    letter: 'Get the Neighbor’s letter',
    letterNote: 'New pieces and news from the paper.',
    join: 'Create my account',
    hello: 'Hello, Paul',
    signOut: 'Sign out',
    saved: 'Saved',
    manifesto: 'Manifesto',
    rubriques: ['Top Stories', 'Essays & Critiques', 'Prose & Poetry', 'Portraits', 'Five Paintings'],
    newsletter: 'The Neighbor’s letter',
    yes: 'Yes',
    no: 'No',
    other: 'FR',
    signedOut: 'Signed out',
    signedIn: 'Signed in',
    close: 'Close',
  },
}

// A person, head and shoulders, drawn in one stroke like the language's
// bubbles.
function PersonIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12.2 3.1 C14.6 3 16.3 4.8 16.2 7.2 C16.1 9.6 14.4 11.3 12 11.3 C9.6 11.2 7.9 9.5 8 7.1 C8.1 4.8 9.9 3.2 12.2 3.1 Z M3.6 20.9 C4.2 16.6 7.6 13.9 12 13.9 C16.5 13.9 19.8 16.7 20.4 20.8"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function LangIcon({ copy }) {
  return (
    <span className="acopt-lang">
      <svg width={languageIcon.width} height={languageIcon.height} viewBox={languageIcon.viewBox} fill="none" aria-hidden="true">
        <path d={languageIcon.d} stroke="currentColor" strokeWidth={languageIcon.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {copy.other}
    </span>
  )
}

// The header as it is now ('band'), with the account left of the language.
// `account` is what stands there.
export function Header({ copy, account }) {
  return (
    <>
      <div className="acopt-row">
        <div className="acopt-side">
          <span className="section-link">{copy.manifesto}</span>
        </div>
        <span className="acopt-wordmark">The Neighbor</span>
        <div className="acopt-side acopt-side--end">
          {account}
          <LangIcon copy={copy} />
        </div>
      </div>
      <Rule className="acopt-rule" />
      <div className="acopt-band">
        {copy.rubriques.map((r, i) => (
          <span key={r} className={`section-link${i === 0 ? ' section-link--active' : ''}`}>{r}</span>
        ))}
      </div>
      <Rule className="acopt-rule" />
    </>
  )
}

export function Page() {
  return (
    <div className="acopt-page">
      <div className="acopt-cards">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="acopt-card">
            <span />
            <span />
            <span />
          </div>
        ))}
      </div>
    </div>
  )
}

// The classic form, in steps: the address, then the code; a new address
// then gives a first name and the letter. Clicking moves it on (nothing is
// sent).
export function SignInForm({ copy, compact = false }) {
  const [step, setStep] = useState('email')
  const [creating, setCreating] = useState(false)
  const [letter, setLetter] = useState(false)
  return (
    <div className={`acopt-form${compact ? ' acopt-form--compact' : ''}`}>
      <p className="acopt-form-title">{creating ? copy.newTitle : copy.title}</p>
      {step === 'email' && (
        <>
          <label className="acopt-label">{copy.email}</label>
          <input className="acopt-input" placeholder="paul@exemple.fr" />
          <button type="button" className="acopt-button" onClick={() => setStep('code')}>{copy.getCode}</button>
          {!creating && (
            <p className="acopt-small">
              {copy.noAccount}{' '}
              <button type="button" className="acopt-textlink" onClick={() => setCreating(true)}>{copy.create}</button>
            </p>
          )}
        </>
      )}
      {step === 'code' && (
        <>
          <p className="acopt-note">{copy.codeNote}</p>
          <label className="acopt-label">{copy.code}</label>
          <input className="acopt-input acopt-input--code" placeholder="······" />
          <button type="button" className="acopt-button" onClick={() => setStep(creating ? 'profile' : 'email')}>{copy.confirm}</button>
        </>
      )}
      {step === 'profile' && (
        <>
          <label className="acopt-label">{copy.firstName}</label>
          <input className="acopt-input" placeholder="Paul" />
          <button type="button" className="acopt-check" onClick={() => setLetter(!letter)}>
            <span className={`acopt-box${letter ? ' acopt-box--on' : ''}`}>{letter ? '✓' : ''}</span>
            <span>
              <span className="acopt-check-title">{copy.letter}</span>
              <span className="acopt-check-note">{copy.letterNote}</span>
            </span>
          </button>
          <button type="button" className="acopt-button" onClick={() => { setStep('email'); setCreating(false) }}>{copy.join}</button>
        </>
      )}
    </div>
  )
}

// Signed in: the greeting, the letter, signing out.
export function AccountMenu({ copy }) {
  const [letter, setLetter] = useState(true)
  return (
    <div className="acopt-menu">
      <p className="acopt-form-title">{copy.hello}</p>
      <p className="acopt-muted">paul@exemple.fr</p>
      <div className="acopt-menu-line">
        <span>{copy.newsletter}</span>
        <span className="acopt-toggle">
          <button type="button" className={`section-link${letter ? ' section-link--active' : ''}`} onClick={() => setLetter(true)}>{copy.yes}</button>
          <span>/</span>
          <button type="button" className={`section-link${!letter ? ' section-link--active' : ''}`} onClick={() => setLetter(false)}>{copy.no}</button>
        </span>
      </div>
      <button type="button" className="acopt-textlink acopt-signout">{copy.signOut}</button>
    </div>
  )
}

// What stands left of the language: the icon, a word, or both.
function AccountLink({ copy, signedIn, open, onClick, icon = true, words = true }) {
  return (
    <button type="button" className={`section-link acopt-account${open ? ' section-link--active' : ''}`} onClick={onClick}>
      {icon && <PersonIcon />}
      {words && <span>{signedIn ? 'Paul' : copy.signIn}</span>}
    </button>
  )
}

// A: the word and the icon; a small panel drops under the header's line,
// at the right, under the link.
function OptionA({ copy, signedIn }) {
  const [open, setOpen] = useState(true)
  return (
    <div className="acopt-relative">
      <Header copy={copy} account={<AccountLink copy={copy} signedIn={signedIn} open={open} onClick={() => setOpen(!open)} />} />
      {open && <div className="acopt-dropdown">{signedIn ? <AccountMenu copy={copy} /> : <SignInForm copy={copy} compact />}</div>}
      <Page />
    </div>
  )
}

// C's words: a first draft of what the drawer says, signed out and signed
// in. The letter's rhythm ("une fois par mois") and the "mot du journal"
// are placeholders, to be decided.
const DRAWER = {
  fr: {
    title: 'Le Voisinage',
    intro: (
      <>
        Devenez <em>voisin</em> du Neighbor : vous recevez notre lettre, et vous rejoignez ceux qui lisent, écrivent
        et dessinent avec nous.
      </>
    ),
    count: (n) => `${n} voisins nous ont déjà rejoints.`,
    letterLabel: 'La lettre',
    letterText: 'Une fois par mois, les nouveaux textes, un portrait, et quelques nouvelles du journal.',
    lastLetter: 'Lire la dernière lettre',
    formLabel: 'Entrer dans le voisinage',
    email: 'Votre adresse e-mail',
    getCode: 'Recevoir un code',
    noPassword: 'Pas de mot de passe : nous vous envoyons un code à six chiffres. La même adresse sert à vous inscrire et à revenir.',
    codeNote: 'Un code vient de partir à paul@exemple.fr. Il reste valable une heure.',
    code: 'Le code reçu',
    confirm: 'Valider',
    resend: 'Renvoyer le code',
    welcome: 'Faisons connaissance',
    welcomeText: 'C’est votre première visite. Deux questions, et vous êtes des nôtres.',
    firstName: 'Votre prénom',
    letterQuestion: 'Recevoir la lettre du Neighbor',
    letterIn: 'Dans quelle langue ?',
    visible: 'Votre prénom pourra apparaître dans le voisinage ; votre adresse, jamais.',
    free: 'C’est gratuit. Vous pourrez vous désabonner, ou supprimer votre compte, à tout moment.',
    join: 'Devenir voisin',
    privacy: 'Politique de confidentialité',
    hello: 'Bonjour, Paul',
    since: 'Voisin depuis novembre 2026',
    wordLabel: 'Un mot du journal',
    word: 'Bientôt, le courrier des voisins : vous pourrez répondre aux textes, et nous publierons les plus belles lettres.',
    yourLetter: 'Votre lettre',
    receive: 'La recevoir',
    language: 'Langue',
    pastLetters: 'Lire les lettres passées',
    yourAccount: 'Votre compte',
    nameLine: 'Prénom',
    emailLine: 'Adresse',
    change: 'Modifier',
    signOut: 'Se déconnecter',
    delete: 'Supprimer mon compte',
    yes: 'Oui',
    no: 'Non',
  },
  en: {
    title: 'The Neighborhood',
    intro: (
      <>
        Become a <em>neighbor</em> of the Neighbor: you get our letter, and you join those who read, write and draw
        with us.
      </>
    ),
    count: (n) => `${n} neighbors have already joined us.`,
    letterLabel: 'The letter',
    letterText: 'Once a month, the new pieces, a portrait, and a little news from the paper.',
    lastLetter: 'Read the latest letter',
    formLabel: 'Enter the neighborhood',
    email: 'Your e-mail address',
    getCode: 'Get a code',
    noPassword: 'No password: we send you a six-digit code. The same address signs you up and brings you back.',
    codeNote: 'A code is on its way to paul@example.com. It works for an hour.',
    code: 'The code you received',
    confirm: 'Confirm',
    resend: 'Send the code again',
    welcome: 'Let’s get acquainted',
    welcomeText: 'This is your first visit. Two questions, and you are one of us.',
    firstName: 'Your first name',
    letterQuestion: 'Get the Neighbor’s letter',
    letterIn: 'In which language?',
    visible: 'Your first name may appear in the neighborhood; your address, never.',
    free: 'It is free. You can unsubscribe, or delete your account, at any time.',
    join: 'Become a neighbor',
    privacy: 'Privacy policy',
    hello: 'Hello, Paul',
    since: 'Neighbor since November 2026',
    wordLabel: 'A word from the paper',
    word: 'Coming soon, the neighbors’ letters page: you will be able to answer the pieces, and we will publish the finest letters.',
    yourLetter: 'Your letter',
    receive: 'Receive it',
    language: 'Language',
    pastLetters: 'Read past letters',
    yourAccount: 'Your account',
    nameLine: 'First name',
    emailLine: 'Address',
    change: 'Change',
    signOut: 'Sign out',
    delete: 'Delete my account',
    yes: 'Yes',
    no: 'No',
  },
}

// A few real neighbours' portraits and their number, from the public
// `neighbours` view.
function useNeighbours() {
  const [state, setState] = useState({ count: 128, avatars: [] })
  useEffect(() => {
    let live = true
    supabase
      .from('neighbours')
      .select('avatar_path', { count: 'exact' })
      .limit(40)
      .then(({ data, count }) => {
        if (!live || !data) return
        const picked = [...data].sort(() => Math.random() - 0.5).slice(0, 6)
        setState({ count: count ?? 128, avatars: picked.map((n) => avatarUrl(n.avatar_path)) })
      })
    return () => {
      live = false
    }
  }, [])
  return state
}

// A cross in two pen strokes, like the site's drawn arrows.
function DrawnCross() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.2 4.6 C8.4 8.6 14.6 14.9 19.6 19.7 M19.3 4.1 C14.9 8.9 9.1 14.7 4.5 19.9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

// Two answers, the chosen one red.
function Choice({ options, value, onChange }) {
  return (
    <span className="acopt-choice">
      {options.map(([v, label], i) => (
        <span key={label} className="acopt-choice-item">
          {i > 0 && <span className="acopt-choice-slash">/</span>}
          <button type="button" className={`section-link${value === v ? ' section-link--active' : ''}`} onClick={() => onChange(v)}>
            {label}
          </button>
        </span>
      ))}
    </span>
  )
}

function DrawerSignedOut({ w }) {
  const { count, avatars } = useNeighbours()
  const [step, setStep] = useState('email')
  const [letter, setLetter] = useState(null)
  const [letterLang, setLetterLang] = useState('fr')
  if (step === 'profile') {
    return (
      <>
        <p className="acopt-d-title">{w.welcome}</p>
        <p className="acopt-d-text">{w.welcomeText}</p>
        <label className="acopt-label">{w.firstName}</label>
        <input className="acopt-input" placeholder="Paul" />
        <p className="acopt-label acopt-gap">{w.letterQuestion}</p>
        <Choice options={[[true, w.yes], [false, w.no]]} value={letter} onChange={setLetter} />
        {letter && (
          <>
            <p className="acopt-label acopt-gap">{w.letterIn}</p>
            <Choice options={[['fr', 'Français'], ['en', 'English']]} value={letterLang} onChange={setLetterLang} />
          </>
        )}
        <p className="acopt-d-small acopt-gap">{w.visible}</p>
        <p className="acopt-d-small">{w.free}</p>
        <button type="button" className="acopt-button acopt-gap" onClick={() => setStep('email')}>{w.join}</button>
        <p className="acopt-d-foot"><span className="acopt-textlink">{w.privacy}</span></p>
      </>
    )
  }
  return (
    <>
      <p className="acopt-d-title">{w.title}</p>
      <p className="acopt-d-text">{w.intro}</p>
      <div className="acopt-faces">
        <span className="acopt-faces-row">
          {avatars.map((src) => (
            <img key={src} src={src} alt="" />
          ))}
        </span>
        <span className="acopt-d-small">{w.count(count)}</span>
      </div>
      <p className="acopt-section-label">{w.letterLabel}</p>
      <p className="acopt-d-text acopt-d-text--small">{w.letterText}</p>
      <p className="acopt-d-arrowlink"><span className="acopt-textlink">{w.lastLetter}</span> →</p>
      <Rule className="acopt-d-rule" />
      <p className="acopt-section-label">{w.formLabel}</p>
      {step === 'email' ? (
        <>
          <label className="acopt-label">{w.email}</label>
          <input className="acopt-input" placeholder="paul@exemple.fr" />
          <button type="button" className="acopt-button" onClick={() => setStep('code')}>{w.getCode}</button>
          <p className="acopt-d-small acopt-gap-s">{w.noPassword}</p>
        </>
      ) : (
        <>
          <p className="acopt-note">{w.codeNote}</p>
          <label className="acopt-label">{w.code}</label>
          <input className="acopt-input acopt-input--code" placeholder="······" />
          <button type="button" className="acopt-button" onClick={() => setStep('profile')}>{w.confirm}</button>
          <p className="acopt-d-small acopt-gap-s"><span className="acopt-textlink">{w.resend}</span></p>
        </>
      )}
      <p className="acopt-d-foot"><span className="acopt-textlink">{w.privacy}</span></p>
    </>
  )
}

function DrawerSignedIn({ w }) {
  const [letter, setLetter] = useState(true)
  const [letterLang, setLetterLang] = useState('fr')
  return (
    <>
      <p className="acopt-d-title">{w.hello}</p>
      <p className="acopt-d-since">{w.since}</p>
      <div className="acopt-word">
        <p className="acopt-section-label">{w.wordLabel}</p>
        <p className="acopt-d-text acopt-d-text--small">{w.word}</p>
      </div>
      <p className="acopt-section-label">{w.yourLetter}</p>
      <div className="acopt-line"><span>{w.receive}</span><Choice options={[[true, w.yes], [false, w.no]]} value={letter} onChange={setLetter} /></div>
      <div className="acopt-line"><span>{w.language}</span><Choice options={[['fr', 'Français'], ['en', 'English']]} value={letterLang} onChange={setLetterLang} /></div>
      <p className="acopt-d-arrowlink"><span className="acopt-textlink">{w.pastLetters}</span> →</p>
      <p className="acopt-section-label acopt-gap">{w.yourAccount}</p>
      <div className="acopt-line"><span>{w.nameLine}</span><span>Paul · <span className="acopt-textlink">{w.change}</span></span></div>
      <div className="acopt-line"><span>{w.emailLine}</span><span>paul@exemple.fr</span></div>
      <p className="acopt-d-links">
        <span className="acopt-textlink">{w.signOut}</span>
        <span className="acopt-textlink acopt-danger">{w.delete}</span>
      </p>
      <p className="acopt-d-foot"><span className="acopt-textlink">{w.privacy}</span></p>
    </>
  )
}

// C: the word alone; a panel slides in from the right, the page's height,
// its edge a drawn line, the page fading behind it.
function OptionC({ copy, signedIn }) {
  const { lang } = useParams()
  const w = DRAWER[lang] ?? DRAWER.en
  const [open, setOpen] = useState(true)
  return (
    <div className="acopt-relative acopt-fill">
      <Header copy={copy} account={<AccountLink copy={copy} signedIn={signedIn} open={open} icon={false} onClick={() => setOpen(!open)} />} />
      <Page />
      <div className={`acopt-fade${open ? ' acopt-fade--on' : ''}`} onClick={() => setOpen(false)} />
      <div className={`acopt-drawer${open ? ' acopt-drawer--open' : ''}`}>
        <Rule vertical className="acopt-drawer-edge" />
        <button type="button" className="acopt-close" onClick={() => setOpen(false)} aria-label={copy.close}><DrawnCross /></button>
        <div className="acopt-drawer-body">
          {signedIn ? <DrawerSignedIn w={w} /> : <DrawerSignedOut w={w} />}
        </div>
      </div>
    </div>
  )
}

export function Screen({ children }) {
  const width = 1440
  const height = 900
  const ref = useRef(null)
  const [scale, setScale] = useState(1)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / width)))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} className="acopt-frame" style={{ height: height * scale }}>
      <div className="acopt-screen" style={{ width, height, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
}

const OPTIONS = { A: OptionA, C: OptionC }

export default function AccountOptionsPage() {
  const { lang } = useParams()
  const copy = COPY[lang] ?? COPY.en
  const [signedIn, setSignedIn] = useState(false)
  return (
    <div className="acopt">
      <div className="acopt-controls">
        <button type="button" className={`section-link${!signedIn ? ' section-link--active' : ''}`} onClick={() => setSignedIn(false)}>{copy.signedOut}</button>
        <button type="button" className={`section-link${signedIn ? ' section-link--active' : ''}`} onClick={() => setSignedIn(true)}>{copy.signedIn}</button>
      </div>
      {Object.entries(OPTIONS).map(([letter, Option]) => (
        <section key={letter} className="acopt-option">
          <div className="acopt-letter">{letter}</div>
          <Screen>
            <Option key={String(signedIn)} copy={copy} signedIn={signedIn} />
          </Screen>
        </section>
      ))}
    </div>
  )
}
