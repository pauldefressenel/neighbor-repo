import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MONTHS } from '../shared/dates.js'
import { CODE_LENGTH, isEmail, useAccount } from './account'
import Rule from './Rule'
import { avatarUrl, supabase } from './supabase'
import './AccountDrawer.css'

// The account panel, opened by the account link left of the language
// (Layout.jsx): it slides in from the right, the window's height, its edge a
// drawn line, the page fading behind it. Chosen as C on the comparison page
// (/:lang/account-options). Signed out: what being a neighbour brings, the
// letter, a few neighbours' portraits, then the address and the code; a new
// address then answers two questions. Signed in: a greeting, a word from the
// paper, the letter and the account.
//
// Placeholders, to be decided: the letter's rhythm ("once a month"), the
// paper's word, and the links to the letters, which lead nowhere yet (none
// has been sent).
const COPY = {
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
    emailPlaceholder: 'victorhugo@gmail.com',
    getCode: 'Recevoir un code',
    invalid: "Cette adresse n'est pas valide.",
    noPassword: 'Pas de mot de passe : nous vous envoyons un code à six chiffres. La même adresse sert à vous inscrire et à revenir.',
    codeNote: (address) => `Un code vient de partir à ${address}. Il reste valable une heure.`,
    code: 'Le code reçu',
    codeLength: (n) => `Le code a ${n} chiffres.`,
    confirm: 'Valider',
    resend: 'Renvoyer le code',
    resent: 'Un nouveau code vient de partir.',
    changeAddress: 'Changer d’adresse',
    welcome: 'Faisons connaissance',
    welcomeText: 'C’est votre première visite. Deux questions, et vous êtes des nôtres.',
    firstName: 'Votre prénom',
    firstNamePlaceholder: 'Victor',
    letterQuestion: 'Recevoir la lettre du Neighbor',
    letterIn: 'Dans quelle langue ?',
    visible: 'Votre prénom pourra apparaître dans le voisinage ; votre adresse, jamais.',
    free: 'C’est gratuit. Vous pourrez vous désabonner, ou supprimer votre compte, à tout moment.',
    missingName: 'Dites-nous votre prénom.',
    missingChoice: 'Dites-nous si vous voulez la lettre.',
    join: 'Devenir voisin',
    privacy: 'Politique de confidentialité',
    hello: (name) => `Bonjour, ${name}`,
    since: (month, year) => `Voisin depuis ${month} ${year}`,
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
    save: 'Enregistrer',
    signOut: 'Se déconnecter',
    delete: 'Supprimer mon compte',
    confirmDelete: 'Supprimer votre compte ? Votre prénom et vos choix seront effacés, et vous ne recevrez plus la lettre. Cela ne peut pas être annulé.',
    yes: 'Oui',
    no: 'Non',
    close: 'Fermer',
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
    emailPlaceholder: 'michaelscott@gmail.com',
    getCode: 'Get a code',
    invalid: "This address doesn't look right.",
    noPassword: 'No password: we send you a six-digit code. The same address signs you up and brings you back.',
    codeNote: (address) => `A code is on its way to ${address}. It works for an hour.`,
    code: 'The code you received',
    codeLength: (n) => `The code has ${n} digits.`,
    confirm: 'Confirm',
    resend: 'Send the code again',
    resent: 'A new code is on its way.',
    changeAddress: 'Use another address',
    welcome: 'Let’s get acquainted',
    welcomeText: 'This is your first visit. Two questions, and you are one of us.',
    firstName: 'Your first name',
    firstNamePlaceholder: 'Virginia',
    letterQuestion: 'Get the Neighbor’s letter',
    letterIn: 'In which language?',
    visible: 'Your first name may appear in the neighborhood; your address, never.',
    free: 'It is free. You can unsubscribe, or delete your account, at any time.',
    missingName: 'Tell us your first name.',
    missingChoice: 'Tell us whether you want the letter.',
    join: 'Become a neighbor',
    privacy: 'Privacy policy',
    hello: (name) => `Hello, ${name}`,
    since: (month, year) => `Neighbor since ${month} ${year}`,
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
    save: 'Save',
    signOut: 'Sign out',
    delete: 'Delete my account',
    confirmDelete: 'Delete your account? Your first name and choices will be erased, and you will no longer get the letter. This cannot be undone.',
    yes: 'Yes',
    no: 'No',
    close: 'Close',
  },
}

const LETTER_LANGS = [
  ['fr', 'Français'],
  ['en', 'English'],
]

// A few real neighbours' portraits and how many have one, from the public
// `neighbours` view. Fetched once, when the panel first opens signed out.
function useNeighbours() {
  const [state, setState] = useState(null)
  useEffect(() => {
    let live = true
    supabase
      .from('neighbours')
      .select('avatar_path', { count: 'exact' })
      .limit(60)
      .then(({ data, count }) => {
        if (!live || !data) return
        const picked = [...data].sort(() => Math.random() - 0.5).slice(0, 6)
        setState({ count, avatars: picked.map((n) => avatarUrl(n.avatar_path)) })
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
      <path
        d="M4.2 4.6 C8.4 8.6 14.6 14.9 19.6 19.7 M19.3 4.1 C14.9 8.9 9.1 14.7 4.5 19.9"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

// Two answers, the chosen one red.
function Choice({ options, value, onChange, label }) {
  return (
    <span className="account-choice" role="radiogroup" aria-label={label}>
      {options.map(([v, text], i) => (
        <span key={text} className="account-choice-item">
          {i > 0 && <span className="account-choice-slash">/</span>}
          <button
            type="button"
            role="radio"
            aria-checked={value === v}
            className={`section-link${value === v ? ' section-link--active' : ''}`}
            onClick={() => onChange(v)}
          >
            {text}
          </button>
        </span>
      ))}
    </span>
  )
}

export default function AccountDrawer({ open, onClose, lang }) {
  const { ready, member } = useAccount()
  const w = COPY[lang] ?? COPY.en
  const closeRef = useRef(null)

  // Escape closes it; the page under it doesn't scroll while it is open.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [open, onClose])

  let body = null
  if (ready) {
    if (!member) body = <SignedOut w={w} lang={lang} onClose={onClose} />
    else if (member.needsProfile) body = <Welcome w={w} lang={lang} onClose={onClose} />
    else body = <SignedIn w={w} lang={lang} onClose={onClose} />
  }

  return (
    <>
      <div className={`account-fade${open ? ' account-fade--on' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`account-drawer${open ? ' account-drawer--open' : ''}`} aria-hidden={!open} inert={!open}>
        <Rule vertical className="account-drawer-edge" />
        <button ref={closeRef} type="button" className="account-close" onClick={onClose} aria-label={w.close}>
          <DrawnCross />
        </button>
        <div className="account-body">{body}</div>
      </aside>
    </>
  )
}

function Privacy({ w, lang, onClose }) {
  return (
    <p className="account-foot">
      <Link to={`/${lang}/privacy`} className="account-textlink" onClick={onClose}>
        {w.privacy}
      </Link>
    </p>
  )
}

// Signed out: why join, the letter, the neighbours, then the address and
// the code.
function SignedOut({ w, lang, onClose }) {
  const neighbours = useNeighbours()
  const { sendCode, verifyCode } = useAccount()
  const [email, setEmail] = useState('')
  const [sentTo, setSentTo] = useState(null)
  const [code, setCode] = useState('')
  const [note, setNote] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const codeRef = useRef(null)

  useEffect(() => {
    if (sentTo) codeRef.current?.focus()
  }, [sentTo])

  const send = async (again = false) => {
    const address = (again ? sentTo : email).trim()
    if (!isEmail(address)) return setError(w.invalid)
    setError(null)
    setBusy(true)
    const failed = await sendCode(address, lang)
    setBusy(false)
    if (failed) return setError(failed)
    setSentTo(address)
    setCode('')
    setNote(again ? w.resent : null)
  }

  const check = async (value) => {
    if (value.length !== CODE_LENGTH) return setError(w.codeLength(CODE_LENGTH))
    setError(null)
    setBusy(true)
    const failed = await verifyCode(sentTo, value, lang)
    setBusy(false)
    if (failed) setError(failed)
  }

  const typeCode = (text) => {
    const digits = text.replace(/\D/g, '').slice(0, CODE_LENGTH)
    setCode(digits)
    if (error) setError(null)
    // A whole code goes on by itself, as in the app.
    if (digits.length === CODE_LENGTH) check(digits)
  }

  return (
    <>
      <p className="account-title">{w.title}</p>
      <p className="account-text">{w.intro}</p>
      {neighbours && (
        <div className="account-faces">
          <span className="account-faces-row">
            {neighbours.avatars.map((src) => (
              <img key={src} src={src} alt="" loading="lazy" />
            ))}
          </span>
          {neighbours.count > 0 && <span className="account-small">{w.count(neighbours.count)}</span>}
        </div>
      )}
      <p className="account-label">{w.letterLabel}</p>
      <p className="account-text account-text--small">{w.letterText}</p>
      <p className="account-arrowlink">
        <span className="account-textlink">{w.lastLetter}</span> →
      </p>
      <Rule className="account-rule" />
      <p className="account-label">{w.formLabel}</p>
      {!sentTo ? (
        <form
          className="account-form"
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
          noValidate
        >
          <label className="account-field-label" htmlFor="account-email">{w.email}</label>
          <input
            id="account-email"
            className="account-input"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (error) setError(null)
            }}
            placeholder={w.emailPlaceholder}
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            disabled={busy}
          />
          <button type="submit" className="account-button" disabled={busy}>{busy ? '…' : w.getCode}</button>
          {error && <p className="account-error">{error}</p>}
          <p className="account-small account-gap-s">{w.noPassword}</p>
        </form>
      ) : (
        <form
          className="account-form"
          onSubmit={(e) => {
            e.preventDefault()
            check(code)
          }}
          noValidate
        >
          <p className="account-note">{note ?? w.codeNote(sentTo)}</p>
          <label className="account-field-label" htmlFor="account-code">{w.code}</label>
          <input
            id="account-code"
            ref={codeRef}
            className="account-input account-input--code"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => typeCode(e.target.value)}
            placeholder={'·'.repeat(CODE_LENGTH)}
            disabled={busy}
          />
          <button type="submit" className="account-button" disabled={busy}>{busy ? '…' : w.confirm}</button>
          {error && <p className="account-error">{error}</p>}
          <p className="account-small account-gap-s account-pair">
            <button type="button" className="account-textlink" onClick={() => send(true)} disabled={busy}>{w.resend}</button>
            <button
              type="button"
              className="account-textlink"
              onClick={() => {
                setSentTo(null)
                setError(null)
              }}
            >
              {w.changeAddress}
            </button>
          </p>
        </form>
      )}
      <Privacy w={w} lang={lang} onClose={onClose} />
    </>
  )
}

// A new neighbour, right after their first code: two questions.
function Welcome({ w, lang, onClose }) {
  const { saveProfile } = useAccount()
  const [firstName, setFirstName] = useState('')
  const [letter, setLetter] = useState(null)
  const [letterLang, setLetterLang] = useState(lang === 'fr' ? 'fr' : 'en')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    if (!firstName.trim()) return setError(w.missingName)
    if (letter === null) return setError(w.missingChoice)
    setError(null)
    setBusy(true)
    const failed = await saveProfile({ firstName: firstName.trim(), newsletter: letter, letterLang: letter ? letterLang : null }, lang)
    setBusy(false)
    if (failed) setError(failed)
  }

  return (
    <form className="account-form account-grow" onSubmit={submit} noValidate>
      <p className="account-title">{w.welcome}</p>
      <p className="account-text">{w.welcomeText}</p>
      <label className="account-field-label" htmlFor="account-name">{w.firstName}</label>
      <input
        id="account-name"
        className="account-input"
        value={firstName}
        onChange={(e) => {
          setFirstName(e.target.value)
          if (error) setError(null)
        }}
        placeholder={w.firstNamePlaceholder}
        autoComplete="given-name"
        maxLength={40}
        disabled={busy}
      />
      <p className="account-field-label account-gap">{w.letterQuestion}</p>
      <Choice
        label={w.letterQuestion}
        options={[
          [true, w.yes],
          [false, w.no],
        ]}
        value={letter}
        onChange={(v) => {
          setLetter(v)
          if (error) setError(null)
        }}
      />
      {letter && (
        <>
          <p className="account-field-label account-gap">{w.letterIn}</p>
          <Choice label={w.letterIn} options={LETTER_LANGS} value={letterLang} onChange={setLetterLang} />
        </>
      )}
      <p className="account-small account-gap">{w.visible}</p>
      <p className="account-small">{w.free}</p>
      {error && <p className="account-error">{error}</p>}
      <button type="submit" className="account-button account-gap" disabled={busy}>{busy ? '…' : w.join}</button>
      <Privacy w={w} lang={lang} onClose={onClose} />
    </form>
  )
}

// Signed in: the greeting, a word from the paper, the letter, the account.
function SignedIn({ w, lang, onClose }) {
  const { member, setNewsletter, setLetterLang, setFirstName, signOut, deleteAccount } = useAccount()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(member.firstName)
  const [error, setError] = useState(null)
  const since = member.since ? new Date(member.since) : null

  const saveName = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    const failed = await setFirstName(name.trim(), lang)
    if (failed) return setError(failed)
    setError(null)
    setEditing(false)
  }

  const remove = async () => {
    if (!window.confirm(w.confirmDelete)) return
    const failed = await deleteAccount(lang)
    if (failed) setError(failed)
  }

  return (
    <>
      <p className="account-title">{w.hello(member.firstName)}</p>
      {since && (
        <p className="account-since">{w.since((MONTHS[lang] ?? MONTHS.en)[since.getUTCMonth()], since.getUTCFullYear())}</p>
      )}
      <div className="account-word">
        <p className="account-label">{w.wordLabel}</p>
        <p className="account-text account-text--small">{w.word}</p>
      </div>

      <p className="account-label">{w.yourLetter}</p>
      <div className="account-line">
        <span>{w.receive}</span>
        <Choice
          label={w.receive}
          options={[
            [true, w.yes],
            [false, w.no],
          ]}
          value={member.newsletter}
          onChange={setNewsletter}
        />
      </div>
      <div className="account-line">
        <span>{w.language}</span>
        <Choice label={w.language} options={LETTER_LANGS} value={member.letterLang ?? lang} onChange={setLetterLang} />
      </div>
      <p className="account-arrowlink">
        <span className="account-textlink">{w.pastLetters}</span> →
      </p>

      <p className="account-label account-gap">{w.yourAccount}</p>
      <div className="account-line">
        <span>{w.nameLine}</span>
        {editing ? (
          <form className="account-inline" onSubmit={saveName}>
            <input
              className="account-inline-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              autoFocus
              aria-label={w.nameLine}
            />
            <button type="submit" className="account-textlink">{w.save}</button>
          </form>
        ) : (
          <span>
            {member.firstName} ·{' '}
            <button type="button" className="account-textlink" onClick={() => setEditing(true)}>{w.change}</button>
          </span>
        )}
      </div>
      <div className="account-line">
        <span>{w.emailLine}</span>
        <span className="account-ellipsis">{member.email}</span>
      </div>
      {error && <p className="account-error">{error}</p>}
      <p className="account-links">
        <button type="button" className="account-textlink" onClick={signOut}>{w.signOut}</button>
        <button type="button" className="account-textlink account-danger" onClick={remove}>{w.delete}</button>
      </p>
      <Privacy w={w} lang={lang} onClose={onClose} />
    </>
  )
}
