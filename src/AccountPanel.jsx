import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CODE_LENGTH, isEmail, useAccount } from './account'
import accountIcon from './accountIcons'
import DrawnFrame from './DrawnFrame'
import './AccountDrawer.css'
import './AccountPanel.css'

// The account panel as chosen on the comparison page (A on
// /:lang/account-options): a small panel under the account link left of the
// language, drawn by hand as a speech bubble whose small tail points up at
// the link's icon (2 on /:lang/panel-options), over the header's line. Signed out,
// the classic form: the address, then the code, then for a new address the
// first name and the letter. Signed in: a greeting, the address, the letter
// (yes / no) and signing out. (C, the panel from the right with more to
// say, is AccountDrawer.jsx, kept behind ACCOUNT_PANEL in Layout.jsx.)
const COPY = {
  fr: {
    signIn: 'Se connecter',
    newTitle: 'Créer un compte',
    email: 'Adresse e-mail',
    emailPlaceholder: 'vous@exemple.fr',
    invalid: "Cette adresse n'est pas valide.",
    getCode: 'Recevoir un code',
    noAccount: 'Pas encore voisin ?',
    create: 'Créer un compte',
    haveAccount: 'Déjà voisin ?',
    codeNote: (address) => `Un code à six chiffres vient de partir à ${address}.`,
    resent: 'Un nouveau code vient de partir.',
    code: 'Code reçu par e-mail',
    codeLength: (n) => `Le code a ${n} chiffres.`,
    confirm: 'Valider',
    resend: 'Renvoyer',
    changeAddress: 'Changer d’adresse',
    firstName: 'Prénom',
    firstNamePlaceholder: 'Victor',
    missingName: 'Dites-nous votre prénom.',
    letter: 'Recevoir la lettre du Neighbor',
    letterNote: 'Les nouveaux textes et les nouvelles du journal.',
    join: 'Créer mon compte',
    hello: (name) => `Bonjour, ${name}`,
    newsletter: 'La lettre du Neighbor',
    yes: 'Oui',
    no: 'Non',
    signOut: 'Se déconnecter',
  },
  en: {
    signIn: 'Sign in',
    newTitle: 'Create an account',
    email: 'E-mail address',
    emailPlaceholder: 'you@example.com',
    invalid: "This address doesn't look right.",
    getCode: 'Get a code',
    noAccount: 'Not a neighbor yet?',
    create: 'Create an account',
    haveAccount: 'Already a neighbor?',
    codeNote: (address) => `A six-digit code is on its way to ${address}.`,
    resent: 'A new code is on its way.',
    code: 'Code sent by e-mail',
    codeLength: (n) => `The code has ${n} digits.`,
    confirm: 'Confirm',
    resend: 'Send again',
    changeAddress: 'Use another address',
    firstName: 'First name',
    firstNamePlaceholder: 'Virginia',
    missingName: 'Tell us your first name.',
    letter: 'Get the Neighbor’s letter',
    letterNote: 'New pieces and news from the paper.',
    join: 'Create my account',
    hello: (name) => `Hello, ${name}`,
    newsletter: 'The Neighbor’s letter',
    yes: 'Yes',
    no: 'No',
    signOut: 'Sign out',
  },
}

// The account link's icon: a bust, drawn like the language's bubbles
// (assets/icons/make-icons.py, chosen as C on /:lang/account-icons).
export function PersonIcon() {
  return (
    <svg
      className="account-person"
      width={accountIcon.width}
      height={accountIcon.height}
      viewBox={accountIcon.viewBox}
      fill="none"
      aria-hidden="true"
    >
      <path
        d={accountIcon.d}
        stroke="currentColor"
        strokeWidth={accountIcon.strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// The fields, the button and the letter's box are drawn too, a little
// straighter than the bubble (A on /:lang/panel-options, made gentler).
const WOBBLE = 0.5

function Field(props) {
  return (
    <span className="account-panel-field">
      <input {...props} />
      <DrawnFrame seed={props.id === 'account-code' ? 3 : 1} wobble={WOBBLE} />
    </span>
  )
}

function Button({ children, ...props }) {
  return (
    <button {...props} className="account-panel-button">
      <DrawnFrame fill seed={2} wobble={WOBBLE} />
      <span>{children}</span>
    </button>
  )
}

// The tail, 0.6 of the full size tried first (1 on /:lang/panel-options),
// and the room between the icon's foot and the bubble's top.
const TAIL_SIZE = 0.6
const TAIL_GAP = 21

const CLOSE_MS = 220
const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// `anchor` is the account link: a click on it toggles the panel itself, so
// it doesn't count as a click outside.
export default function AccountPanel({ open, onClose, lang, anchor }) {
  const { ready, member } = useAccount()
  const w = COPY[lang] ?? COPY.en
  const ref = useRef(null)
  const [place, setPlace] = useState(null)
  // It stays on the page while it fades out after closing (`shown`), unless
  // the reader asks for less motion.
  const [shown, setShown] = useState(open)
  if (open && !shown) setShown(true)
  if (!open && shown && REDUCED()) setShown(false)

  // The bubble hangs 21px under the icon's foot, its tail's tip under the
  // icon's middle (measured, as the header's rows differ by width).
  useLayoutEffect(() => {
    if (!open || !ready) return
    const measure = () => {
      const panel = ref.current
      const icon = anchor?.current?.querySelector('.account-person')
      if (!panel || !icon || !panel.offsetParent) return
      const box = panel.offsetParent.getBoundingClientRect()
      const i = icon.getBoundingClientRect()
      const right = panel.getBoundingClientRect().right
      setPlace({ top: i.bottom - box.top + TAIL_GAP, tail: right - (i.left + i.width / 2) })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [open, ready, anchor])

  // Once closed, it leaves the page when its fade is over (CLOSE_MS, the
  // closing animation's length in AccountPanel.css).
  useEffect(() => {
    if (open || !shown) return
    const timer = setTimeout(() => setShown(false), CLOSE_MS)
    return () => clearTimeout(timer)
  }, [open, shown])

  // Escape, or a click anywhere else, closes it.
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    const onDown = (e) => {
      if (ref.current?.contains(e.target) || anchor?.current?.contains(e.target)) return
      onClose()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open, onClose, anchor])

  if (!shown || !ready) return null
  return (
    <div
      ref={ref}
      className={`account-panel${open ? '' : ' account-panel--closing'}`}
      style={place ? { top: place.top } : undefined}
      role="dialog"
      aria-label={member ? w.hello(member.firstName ?? '') : w.signIn}
    >
      {place && <DrawnFrame tail={place.tail} tailSize={TAIL_SIZE} />}
      {!member ? (
        <SignIn w={w} lang={lang} />
      ) : member.needsProfile ? (
        <Profile w={w} lang={lang} />
      ) : (
        <Menu w={w} />
      )}
    </div>
  )
}

// The address, then the code. The same address signs up and signs in;
// "Créer un compte" only changes the title, and "Se connecter" changes it
// back.
function SignIn({ w, lang }) {
  const { sendCode, verifyCode } = useAccount()
  const [creating, setCreating] = useState(false)
  const [email, setEmail] = useState('')
  const [sentTo, setSentTo] = useState(null)
  const [code, setCode] = useState('')
  const [note, setNote] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const emailRef = useRef(null)
  const codeRef = useRef(null)

  // The address's field has the focus when the panel opens, the code's once
  // the code is sent.
  useEffect(() => {
    ;(sentTo ? codeRef : emailRef).current?.focus()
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
    <form
      className="account-form account-panel-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (sentTo) check(code)
        else send()
      }}
      noValidate
    >
      <p className="account-panel-title">{creating ? w.newTitle : w.signIn}</p>
      {!sentTo ? (
        <>
          <label className="account-field-label" htmlFor="account-email">{w.email}</label>
          <Field
            id="account-email"
            ref={emailRef}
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
          <Button type="submit" disabled={busy}>{busy ? '…' : w.getCode}</Button>
          {error && <p className="account-error">{error}</p>}
          <p className="account-panel-small">
            {creating ? w.haveAccount : w.noAccount}{' '}
            <button type="button" className="account-textlink" onClick={() => setCreating(!creating)}>
              {creating ? w.signIn : w.create}
            </button>
          </p>
        </>
      ) : (
        <>
          <p className="account-note">{note ?? w.codeNote(sentTo)}</p>
          <label className="account-field-label" htmlFor="account-code">{w.code}</label>
          <Field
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
          <Button type="submit" disabled={busy}>{busy ? '…' : w.confirm}</Button>
          {error && <p className="account-error">{error}</p>}
          <p className="account-panel-small account-pair">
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
        </>
      )}
    </form>
  )
}

// A new address, right after its code: the first name and the letter, its
// box left empty.
function Profile({ w, lang }) {
  const { saveProfile } = useAccount()
  const [firstName, setFirstName] = useState('')
  const [letter, setLetter] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    if (!firstName.trim()) return setError(w.missingName)
    setError(null)
    setBusy(true)
    const failed = await saveProfile({ firstName: firstName.trim(), newsletter: letter, letterLang: letter ? lang : null }, lang)
    setBusy(false)
    if (failed) setError(failed)
  }

  return (
    <form className="account-form account-panel-form" onSubmit={submit} noValidate>
      <p className="account-panel-title">{w.newTitle}</p>
      <label className="account-field-label" htmlFor="account-name">{w.firstName}</label>
      <Field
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
        autoFocus
        disabled={busy}
      />
      <button type="button" className="account-check" role="checkbox" aria-checked={letter} onClick={() => setLetter(!letter)}>
        <span className={`account-box${letter ? ' account-box--on' : ''}`}>
          <DrawnFrame fill={letter} seed={3} wobble={WOBBLE} />
          {letter && <span className="account-tick">✓</span>}
        </span>
        <span>
          <span className="account-check-title">{w.letter}</span>
          <span className="account-check-note">{w.letterNote}</span>
        </span>
      </button>
      <Button type="submit" disabled={busy}>{busy ? '…' : w.join}</Button>
      {error && <p className="account-error">{error}</p>}
    </form>
  )
}

// Signed in: the greeting, the address, the letter, signing out.
function Menu({ w }) {
  const { member, setNewsletter, signOut } = useAccount()
  return (
    <div className="account-panel-form">
      <p className="account-panel-title">{w.hello(member.firstName)}</p>
      <p className="account-panel-muted">{member.email}</p>
      <div className="account-panel-line">
        <span>{w.newsletter}</span>
        <span className="account-choice">
          {[
            [true, w.yes],
            [false, w.no],
          ].map(([v, label], i) => (
            <span key={label} className="account-choice-item">
              {i > 0 && <span className="account-choice-slash">/</span>}
              <button
                type="button"
                className={`section-link${member.newsletter === v ? ' section-link--active' : ''}`}
                aria-pressed={member.newsletter === v}
                onClick={() => setNewsletter(v)}
              >
                {label}
              </button>
            </span>
          ))}
        </span>
      </div>
      <button type="button" className="account-textlink account-panel-signout" onClick={signOut}>{w.signOut}</button>
    </div>
  )
}
