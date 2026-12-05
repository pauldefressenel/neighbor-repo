import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { CODE_LENGTH, isEmail, useAccount } from './account'
import { i18n } from './i18n'
import PageTitle from './PageTitle'
import Rule from './Rule'
import './VoisinagePage.css'

// The page's words. The sign-in's are the app's (mobile/src/NeighbourLanding.js).
const COPY = {
  fr: {
    modes: { up: "S'inscrire", in: 'Se connecter' },
    descriptions: {
      up: (
        <>
          En devenant <em>voisin</em>, vous recevez la lettre du Neighbor, et bien plus encore à venir.
        </>
      ),
      in: (
        <>
          Vous revoilà{' '}! Vos <em>voisins</em> vous ont gardé une place.
        </>
      ),
    },
    placeholder: 'votre adresse e-mail',
    invalid: "Cette adresse n'est pas valide.",
    send: 'Envoyer',
    change: 'Modifier',
    sent: 'Un code vient de partir à cette adresse.',
    resent: 'Un nouveau code vient de partir.',
    codeLabel: 'Le code reçu par e-mail',
    codeLength: (n) => `Le code a ${n} chiffres.`,
    resend: 'Renvoyer',
    welcome: 'Faisons connaissance',
    firstName: 'Votre prénom',
    firstNamePlaceholder: 'Victor',
    newsletter: 'La lettre du Neighbor',
    newsletterNote: 'Les nouveaux textes et les nouvelles du journal, par e-mail.',
    yes: 'Envoyez-la-moi',
    no: 'Non merci',
    missingName: 'Dites-nous votre prénom.',
    missingChoice: 'Dites-nous si vous voulez la lettre.',
    join: 'Devenir voisin',
    hello: (name) => `Bonjour, ${name}`,
    email: 'Votre adresse',
    signOut: 'Se déconnecter',
  },
  en: {
    modes: { up: 'Sign up', in: 'Sign in' },
    descriptions: {
      up: (
        <>
          When becoming a <em>neighbor</em>, you get the Neighbor’s letter, and much more to come.
        </>
      ),
      in: (
        <>
          Welcome back! Your <em>neighbors</em> kept you a seat.
        </>
      ),
    },
    placeholder: 'your e-mail address',
    invalid: "This address doesn't look right.",
    send: 'Send',
    change: 'Change',
    sent: 'A code is on its way to this address.',
    resent: 'A new code is on its way.',
    codeLabel: 'The code sent by e-mail',
    codeLength: (n) => `The code has ${n} digits.`,
    resend: 'Resend',
    welcome: 'Let’s get acquainted',
    firstName: 'Your first name',
    firstNamePlaceholder: 'Virginia',
    newsletter: 'The Neighbor’s letter',
    newsletterNote: 'New pieces and news from the paper, by e-mail.',
    yes: 'Send it to me',
    no: 'No thanks',
    missingName: 'Tell us your first name.',
    missingChoice: 'Tell us whether you want the letter.',
    join: 'Become a neighbor',
    hello: (name) => `Hello, ${name}`,
    email: 'Your address',
    signOut: 'Sign out',
  },
}

// The Neighborhood, the app's Voisinage: signed out, the sign-in (an
// address, then the code e-mailed to it); a new neighbour then gives their
// first name and answers the newsletter question; signed in, their account.
// No avatar for now.
export default function VoisinagePage() {
  const { lang } = useParams()
  const { ready, member } = useAccount()
  const copy = COPY[lang] ?? COPY.en
  const t = i18n[lang] ?? i18n.en
  let content = null
  if (ready) {
    // Keyed so the new content rises in when the state changes.
    if (!member) content = <SignIn key="in" copy={copy} lang={lang} />
    else if (member.needsProfile) content = <Welcome key="welcome" copy={copy} lang={lang} />
    else content = <Account key="account" copy={copy} />
  }
  return (
    <main className="main voisinage">
      <PageTitle>{t.neighborhood}</PageTitle>
      {content}
    </main>
  )
}

// "S'inscrire / Se connecter", the chosen one red, with the address right
// under them, since they say what the address is for. Once it is sent the
// address greys, with "Modifier", and the code field opens under it.
function SignIn({ copy, lang }) {
  const { sendCode, verifyCode } = useAccount()
  const [mode, setMode] = useState('up')
  const [email, setEmail] = useState('')
  const [sentTo, setSentTo] = useState(null)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState(null)
  const [error, setError] = useState(null)
  const codeRef = useRef(null)

  useEffect(() => {
    if (sentTo) codeRef.current?.focus()
  }, [sentTo])

  const send = async (again = false) => {
    const address = (again ? sentTo : email).trim()
    if (!isEmail(address)) return setError(copy.invalid)
    setError(null)
    setBusy(true)
    const failed = await sendCode(address, lang)
    setBusy(false)
    if (failed) return setError(failed)
    setSentTo(address)
    setCode('')
    setNote(again ? copy.resent : copy.sent)
  }

  const check = async (value) => {
    if (value.length !== CODE_LENGTH) return setError(copy.codeLength(CODE_LENGTH))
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

  const change = () => {
    setSentTo(null)
    setCode('')
    setNote(null)
    setError(null)
  }

  return (
    <div className="voisinage-content">
      <div className="voisinage-modes">
        {Object.entries(copy.modes).map(([key, label], i) => (
          <span key={key} className="voisinage-modes-item">
            {i > 0 && <span className="voisinage-slash">/</span>}
            <button
              type="button"
              className={`voisinage-link${mode === key ? ' voisinage-link--on' : ''}`}
              onClick={() => {
                setMode(key)
                change()
              }}
            >
              {label}
            </button>
          </span>
        ))}
      </div>

      <form
        className="voisinage-field"
        onSubmit={(e) => {
          e.preventDefault()
          if (!sentTo) send()
        }}
        noValidate
      >
        <div className="voisinage-line">
          <input
            className="voisinage-input"
            type="email"
            value={sentTo ?? email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (error) setError(null)
            }}
            placeholder={copy.placeholder}
            aria-label={copy.placeholder}
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            disabled={!!sentTo || busy}
          />
          {sentTo ? (
            <button type="button" className="voisinage-link" onClick={change}>
              {copy.change}
            </button>
          ) : (
            <button type="submit" className={`voisinage-link${isEmail(email) ? ' voisinage-link--on' : ''}`} disabled={busy}>
              {busy ? '…' : copy.send}
            </button>
          )}
        </div>
        <Rule className="voisinage-rule" />
      </form>

      {sentTo && (
        <div className="voisinage-field voisinage-rise">
          <p className="voisinage-note">{note}</p>
          <label className="voisinage-label" htmlFor="voisinage-code">{copy.codeLabel}</label>
          <div className="voisinage-line">
            <input
              id="voisinage-code"
              ref={codeRef}
              className="voisinage-input voisinage-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={(e) => typeCode(e.target.value)}
              placeholder={'·'.repeat(CODE_LENGTH)}
              disabled={busy}
            />
            <button type="button" className="voisinage-link" onClick={() => send(true)} disabled={busy}>
              {copy.resend}
            </button>
          </div>
          <Rule className="voisinage-rule" />
        </div>
      )}

      {error && <p className="voisinage-error">{error}</p>}

      <p className="voisinage-description">{copy.descriptions[mode]}</p>
    </div>
  )
}

// A new neighbour, right after their first code: their first name and the
// newsletter, asked with nothing chosen in advance.
function Welcome({ copy, lang }) {
  const { saveProfile, signOut, member } = useAccount()
  const [firstName, setFirstName] = useState('')
  const [newsletter, setNewsletter] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const ready = firstName.trim() && newsletter !== null

  const submit = async (e) => {
    e.preventDefault()
    if (!firstName.trim()) return setError(copy.missingName)
    if (newsletter === null) return setError(copy.missingChoice)
    setError(null)
    setBusy(true)
    const failed = await saveProfile({ firstName: firstName.trim(), newsletter }, lang)
    setBusy(false)
    if (failed) setError(failed)
  }

  return (
    <form className="voisinage-content" onSubmit={submit} noValidate>
      <p className="voisinage-heading">{copy.welcome}</p>

      <div className="voisinage-field">
        <label className="voisinage-label" htmlFor="voisinage-name">{copy.firstName}</label>
        <input
          id="voisinage-name"
          className="voisinage-input"
          value={firstName}
          onChange={(e) => {
            setFirstName(e.target.value)
            if (error) setError(null)
          }}
          placeholder={copy.firstNamePlaceholder}
          autoComplete="given-name"
          maxLength={40}
          disabled={busy}
        />
        <Rule className="voisinage-rule" />
      </div>

      <Newsletter
        copy={copy}
        value={newsletter}
        onChange={(v) => {
          setNewsletter(v)
          if (error) setError(null)
        }}
      />

      {error && <p className="voisinage-error">{error}</p>}

      <button type="submit" className={`voisinage-link voisinage-submit${ready ? ' voisinage-link--on' : ''}`} disabled={busy}>
        {busy ? '…' : copy.join}
      </button>

      <p className="voisinage-small">
        {member.email} ·{' '}
        <button type="button" className="voisinage-quiet" onClick={signOut}>{copy.signOut}</button>
      </p>
    </form>
  )
}

// Signed in: a greeting, the address, the newsletter (changed at once), and
// signing out.
function Account({ copy }) {
  const { member, setNewsletter, signOut } = useAccount()
  return (
    <div className="voisinage-content">
      <p className="voisinage-heading">{copy.hello(member.firstName)}</p>

      <div className="voisinage-field">
        <p className="voisinage-label">{copy.email}</p>
        <p className="voisinage-value">{member.email}</p>
        <Rule className="voisinage-rule" />
      </div>

      <Newsletter copy={copy} value={member.newsletter} onChange={setNewsletter} />

      <button type="button" className="voisinage-link voisinage-submit" onClick={signOut}>
        {copy.signOut}
      </button>
    </div>
  )
}

// The newsletter question: two answers, the chosen one red.
function Newsletter({ copy, value, onChange }) {
  return (
    <div className="voisinage-field">
      <p className="voisinage-label">{copy.newsletter}</p>
      <p className="voisinage-note">{copy.newsletterNote}</p>
      <div className="voisinage-choices" role="radiogroup" aria-label={copy.newsletter}>
        {[
          [true, copy.yes],
          [false, copy.no],
        ].map(([v, label]) => (
          <button
            key={label}
            type="button"
            role="radio"
            aria-checked={value === v}
            className={`voisinage-link${value === v ? ' voisinage-link--on' : ''}`}
            onClick={() => onChange(v)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
