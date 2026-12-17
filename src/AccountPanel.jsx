import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CODE_LENGTH, PASSWORD_MIN, isEmail, readSelfie, useAccount } from './account'
import accountIcon from './accountIcons'
import DrawnFrame from './DrawnFrame'
import Arrow from './Arrow'
import Rule from './Rule'
import AccountHome from './AccountHome'
import { countries } from './countries'
import { avatarUrl } from './supabase'
import { AVATARS_OPEN } from './sections'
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
    signInPasswordPlaceholder: 'Votre mot de passe',
    invalid: "Cette adresse n'est pas valide.",
    getCode: 'Recevoir un code',
    noAccount: 'Pas encore voisin ?',
    invite: 'En tant que voisin, vous obtenez le privilège d’ajouter des commentaires aux textes, de jouer aux jeux The Neighbor et de recevoir la newsletter, si vous le voulez.',
    create: 'Créer un compte',
    haveAccount: 'Déjà voisin ?',
    codeNote: 'Un code à six chiffres a été envoyé.',
    resent: 'Un nouveau code vient de partir.',
    code: 'Code reçu par e-mail',
    codeLength: (n) => `Le code a ${n} chiffres.`,
    confirm: 'Valider',
    resend: 'Renvoyer',
    changeAddress: 'Changer d’adresse',
    firstName: 'Prénom',
    firstNamePlaceholder: 'Victor',
    missingName: 'Dites-nous votre prénom.',
    lastName: 'Nom',
    lastNamePlaceholder: 'Hugo',
    missingLastName: 'Dites-nous votre nom.',
    country: 'Pays',
    pickCountry: 'Choisir un pays',
    missingCountry: 'Dites-nous où vous vivez.',
    letter: 'Recevoir la lettre du Neighbor',
    letterNote: 'Les nouveaux textes et les nouvelles du journal.',
    join: 'Créer mon compte',
    hello: (name) => `Bonjour, ${name}`,
    newsletter: 'La lettre du Neighbor',
    yes: 'Oui',
    no: 'Non',
    signOut: 'Se déconnecter',
    password: 'Mot de passe',
    passwordPlaceholder: '6 caractères min',
    shortPassword: 'Le mot de passe doit faire au moins 6 caractères.',
    signInButton: 'Se connecter',
    forgot: 'Mot de passe oublié ?',
    forgotTitle: 'Mot de passe oublié',
    forgotNote: 'Nous allons vous envoyer un code.',
    newPassword: 'Nouveau mot de passe',
    repeat: 'Confirmer',
    mismatch: 'Les deux mots de passe ne sont pas les mêmes.',
    backToSignIn: 'Retour',
    changePassword: 'Changer',
    choose: 'Choisir',
    save: 'Enregistrer',
    passwordSaved: 'Mot de passe enregistré.',
    since: (d) => `Voisin depuis ${d}`,
    portrait: 'Mon portrait',
    makePortrait: 'Créer mon portrait',
    redo: 'Refaire',
    profile: 'Mon profil',
    edit: 'Modifier',
    portraitNote: 'Envoyez un selfie : nous le dessinons pour le mur des voisins.',
    pickPhoto: 'Choisir une photo',
    otherPhoto: 'Une autre photo',
    activity: 'Sur votre portrait, vous êtes en train de…',
    activityPlaceholder: 'lire un livre',
    draw: 'Dessiner mon portrait',
    drawing: 'Le portrait se dessine. Cela prend environ une minute.',
    keep: 'Garder ce portrait',
    again: 'Recommencer',
    left: (n) => (n > 1 ? `Encore ${n} essais aujourd’hui.` : n === 1 ? 'Encore un essai aujourd’hui.' : 'Plus d’essai aujourd’hui.'),
    later: 'Plus tard',
    cancel: 'Annuler',
    noPhoto: 'Choisissez d’abord une photo.',
    remove: 'Supprimer mon compte',
    confirmRemove: 'Supprimer votre compte ? Votre profil et vos commentaires seront effacés, et vous ne recevrez plus la lettre. Cela ne peut pas être annulé.',
    // Signed in, on wide screens (AccountHome.jsx).
    editLower: 'modifier',
    games: 'Les jeux',
    exquisite: 'cadavre exquis',
    readComment: 'Lire et commenter',
    comments: (n) => `${n} commentaire${n > 1 ? 's' : ''}`,
    letterShort: 'La newsletter',
    or: 'ou',
    emailLabel: 'E-mail',
    motifs: 'Motifs',
    clickOn: 'Cliquer dessus',
  },
  en: {
    signIn: 'Sign in',
    newTitle: 'Create an account',
    email: 'E-mail address',
    emailPlaceholder: 'you@example.com',
    signInPasswordPlaceholder: 'Your password',
    invalid: "This address doesn't look right.",
    getCode: 'Get a code',
    noAccount: 'Not a neighbor yet?',
    invite: 'As a neighbor, you can comment on the pieces, play The Neighbor games and get the newsletter, if you like.',
    create: 'Create an account',
    haveAccount: 'Already a neighbor?',
    codeNote: 'A six-digit code was sent.',
    resent: 'A new code is on its way.',
    code: 'Code sent by e-mail',
    codeLength: (n) => `The code has ${n} digits.`,
    confirm: 'Confirm',
    resend: 'Send again',
    changeAddress: 'Use another address',
    firstName: 'First name',
    firstNamePlaceholder: 'Michael',
    missingName: 'Tell us your first name.',
    lastName: 'Last name',
    lastNamePlaceholder: 'Scott',
    missingLastName: 'Tell us your last name.',
    country: 'Country',
    pickCountry: 'Choose a country',
    missingCountry: 'Tell us where you live.',
    letter: 'Get The Neighbor’s newsletter',
    letterNote: 'New pieces and news from the paper.',
    join: 'Create my account',
    hello: (name) => `Hello, ${name}`,
    newsletter: 'Receive the newsletter',
    yes: 'Yes',
    no: 'No',
    signOut: 'Sign out',
    password: 'Password',
    passwordPlaceholder: '6 characters min',
    shortPassword: 'The password needs at least 6 characters.',
    signInButton: 'Sign in',
    forgot: 'Forgot your password?',
    forgotTitle: 'Forgotten password',
    forgotNote: 'We’ll send you a code.',
    newPassword: 'New password',
    repeat: 'Confirm',
    mismatch: 'The two passwords don’t match.',
    backToSignIn: 'Back',
    changePassword: 'Change',
    choose: 'Choose',
    save: 'Save',
    passwordSaved: 'Password saved.',
    since: (d) => `Neighbor since ${d}`,
    portrait: 'My portrait',
    makePortrait: 'Create my portrait',
    redo: 'Redo',
    profile: 'My profile',
    edit: 'Edit',
    portraitNote: 'Send us a selfie: we draw it for the neighbors’ wall.',
    pickPhoto: 'Choose a photo',
    otherPhoto: 'Another photo',
    activity: 'In your portrait, you are…',
    activityPlaceholder: 'reading a book',
    draw: 'Draw my portrait',
    drawing: 'The portrait is being drawn. It takes about a minute.',
    keep: 'Keep this portrait',
    again: 'Start again',
    left: (n) => (n > 1 ? `${n} more tries today.` : n === 1 ? 'One more try today.' : 'No more tries today.'),
    later: 'Later',
    cancel: 'Cancel',
    noPhoto: 'Choose a photo first.',
    remove: 'Delete my account',
    confirmRemove: 'Delete your account? Your profile and comments will be erased, and you will no longer get the newsletter. This cannot be undone.',
    editLower: 'edit',
    games: 'The games',
    exquisite: 'exquisite corpse',
    readComment: 'Read and comment',
    comments: (n) => `${n} comment${n === 1 ? '' : 's'}`,
    letterShort: 'The newsletter',
    or: 'or',
    emailLabel: 'E-mail',
    motifs: 'Motifs',
    clickOn: 'Click on them',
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
// On phones, shakier.
const PHONE = () => window.matchMedia('(max-width: 749.98px)').matches
const wobble = () => (PHONE() ? 1.8 : WOBBLE)

function Field(props) {
  return (
    <span className="account-panel-field">
      <input {...props} />
      <DrawnFrame seed={props.id === 'account-code' ? 3 : 1} wobble={wobble()} />
    </span>
  )
}

// A list to choose from, drawn like the fields, with the back arrow's
// chevron turned down.
function Select({ children, ...props }) {
  return (
    <span className="account-panel-field account-panel-select">
      <select {...props}>{children}</select>
      <span className="account-panel-chevron"><Arrow /></span>
      <DrawnFrame seed={4} wobble={wobble()} />
    </span>
  )
}

// The newsletter's tick: one pen stroke, starting in the box and leaving it
// at the top right (B on /:lang/newsletter-options).
function Tick() {
  return (
    <svg className="account-tick" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4.2 12.6 C5.6 13.8 7 15.4 8.4 17.6 C8.6 17.9 8.9 17.9 9.1 17.6 C11.8 12.4 15.4 7.4 20.6 2.8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Button({ children, ...props }) {
  return (
    <button {...props} className="account-panel-button">
      <DrawnFrame fill seed={2} wobble={wobble()} />
      <span>{children}</span>
    </button>
  )
}

// The tail, 0.6 of the full size tried first (1 on /:lang/panel-options),
// and the room between the icon's foot and the bubble's top.
const TAIL_SIZE = 0.6
const TAIL_GAP = 21

const CLOSE_MS = 220

// Every step takes a second at least, its button fading meanwhile, so the
// panel never jumps to the next screen the moment a button is pressed.
// `atLeast` waits alongside the request; a step whose success changes the
// screen by itself (a code accepted, a password signed in with) waits
// first instead, with `pause`.
const STEP_MS = 1000
const pause = (ms = STEP_MS) => new Promise((done) => setTimeout(done, ms))
const atLeast = (promise) => Promise.all([promise, pause()]).then(([value]) => value)

// The password and its repetition side by side, like the names, on the
// profile step, a forgotten password and the signed-in panel.
function PasswordPair({ w, id, password, again, onPassword, onAgain, busy, label, autoFocus }) {
  return (
    <div className="account-panel-names">
      <div>
        <label className="account-field-label" htmlFor={id}>{label ?? w.password}</label>
        <Field
          id={id}
          className="account-input"
          type="password"
          value={password}
          onChange={(e) => onPassword(e.target.value)}
          placeholder={w.passwordPlaceholder}
          autoComplete="new-password"
          autoFocus={autoFocus}
          disabled={busy}
        />
      </div>
      <div>
        <label className="account-field-label" htmlFor={`${id}-again`}>{w.repeat}</label>
        <Field
          id={`${id}-again`}
          className="account-input"
          type="password"
          value={again}
          onChange={(e) => onAgain(e.target.value)}
          autoComplete="new-password"
          disabled={busy}
        />
      </div>
    </div>
  )
}

// What's wrong with a new password and its repetition, if anything.
const newPasswordError = (w, password, again) =>
  password.length < PASSWORD_MIN ? w.shortPassword : password !== again ? w.mismatch : null
const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// `anchor` is the account link: a click on it toggles the panel itself, so
// it doesn't count as a click outside.
export default function AccountPanel({ open, onClose, lang, anchor }) {
  const { ready, member } = useAccount()
  const w = COPY[lang] ?? COPY.en
  // After a code asked for a forgotten password, the new one is chosen
  // before anything else.
  const [choosing, setChoosing] = useState(false)
  // The portrait step: right after the profile, or from the panel.
  const [portrait, setPortrait] = useState(false)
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
  // On phones it is drawn on the page itself rather than in the header, so
  // that it comes over the menu it is opened from.
  const phone = window.matchMedia('(max-width: 749.98px)').matches
  const panel = (
    <div
      ref={ref}
      className={`account-panel${open ? '' : ' account-panel--closing'}`}
      style={place ? { top: place.top } : undefined}
      role="dialog"
      aria-label={member ? w.hello(member.firstName ?? '') : w.signIn}
    >
      {place && <DrawnFrame tail={place.tail} tailSize={TAIL_SIZE} />}
      {/* On phones, where it rises from the screen's foot: a way to close
          it. */}
      <button type="button" className="account-panel-close" onClick={onClose} aria-label={lang === 'fr' ? 'Fermer' : 'Close'}>
        <svg className="account-panel-close-drawn" width="18" height="18" viewBox="2 2 16 16" fill="none" aria-hidden="true">
          <path d="M4.5 4.5 C8.2 8.3 11.9 11.8 15.5 15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M15.5 4.5 C11.8 8.1 8.3 11.9 4.5 15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      {!member ? (
        <SignIn w={w} lang={lang} onForgot={setChoosing} />
      ) : choosing ? (
        <NewPassword w={w} lang={lang} onDone={() => setChoosing(false)} />
      ) : member.needsProfile ? (
        <Profile w={w} lang={lang} onSaved={() => AVATARS_OPEN && setPortrait(true)} />
      ) : AVATARS_OPEN && portrait ? (
        <Portrait w={w} lang={lang} onDone={() => setPortrait(false)} />
      ) : phone ? (
        <Menu w={w} lang={lang} onPortrait={() => setPortrait(true)} />
      ) : (
        <AccountHome w={w} lang={lang} onClose={onClose} />
      )}
    </div>
  )
  return phone ? createPortal(panel, document.body) : panel
}

// Three ways in, each on the address first. Signing in: the address and
// the password. Creating an account: the address alone, then the code sent
// to it, which proves it is theirs; the profile step (Profile) follows, with
// the password. A forgotten password: the address, then the code, then a
// new password (NewPassword, which the panel shows next).
function SignIn({ w, lang, onForgot }) {
  // On phones the fields say what they are, with no labels over them.
  const phone = PHONE()
  const { sendCode, verifyCode, signInWithPassword } = useAccount()
  const [mode, setMode] = useState('signin') // 'signin' | 'create' | 'forgot'
  const [email, setEmail] = useState('')
  const [password, setPasswordText] = useState('')
  const [sentTo, setSentTo] = useState(null)
  const [code, setCode] = useState('')
  const [note, setNote] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const emailRef = useRef(null)
  const codeRef = useRef(null)

  // The address's field has the focus when the panel opens, the code's once
  // the code is sent. On phones the address waits for a tap: its focus
  // brought the keyboard up with the sheet, which pushed the page away.
  useEffect(() => {
    if (sentTo) codeRef.current?.focus()
    else if (!window.matchMedia('(max-width: 749.98px)').matches) emailRef.current?.focus()
  }, [sentTo])

  const switchTo = (next) => {
    setMode(next)
    setError(null)
  }

  const send = async (resend = false) => {
    const address = (resend ? sentTo : email).trim()
    if (!isEmail(address)) return setError(w.invalid)
    setError(null)
    setBusy(true)
    const failed = await atLeast(sendCode(address, lang))
    setBusy(false)
    if (failed) return setError(failed)
    setSentTo(address)
    setCode('')
    setNote(resend ? w.resent : null)
  }

  const check = async (value) => {
    if (value.length !== CODE_LENGTH) return setError(w.codeLength(CODE_LENGTH))
    setError(null)
    setBusy(true)
    // Said before the code is checked: once it is, the reader is signed in
    // and the panel moves on at once.
    await pause()
    if (mode === 'forgot') onForgot(true)
    const failed = await verifyCode(sentTo, value, lang)
    if (failed) {
      if (mode === 'forgot') onForgot(false)
      setBusy(false)
      return setError(failed)
    }
  }

  const enter = async () => {
    const address = email.trim()
    if (!isEmail(address)) return setError(w.invalid)
    if (!password) return setError(w.shortPassword)
    setError(null)
    setBusy(true)
    await pause()
    const failed = await signInWithPassword(address, password, lang)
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
        else if (mode === 'signin') enter()
        else send()
      }}
      noValidate
    >
      <p className="account-panel-title">{{ signin: w.signIn, create: w.newTitle, forgot: w.forgotTitle }[mode]}</p>
      {!sentTo ? (
        <>
          {mode === 'forgot' && <p className="account-note">{w.forgotNote}</p>}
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
            placeholder={phone ? w.email : w.emailPlaceholder}
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            disabled={busy}
          />
          {mode === 'signin' && (
            <>
              <label className="account-field-label" htmlFor="account-password">{w.password}</label>
              <Field
                id="account-password"
                className="account-input"
                type="password"
                value={password}
                onChange={(e) => {
                  setPasswordText(e.target.value)
                  if (error) setError(null)
                }}
                autoComplete="current-password"
                placeholder={phone ? w.password : w.signInPasswordPlaceholder}
                disabled={busy}
              />
            </>
          )}
          <Button type="submit" disabled={busy}>{mode === 'signin' ? w.signInButton : w.getCode}</Button>
          {error && <p className="account-error">{error}</p>}
          {phone && mode === 'signin' ? (
            // On phones the two links on one line.
            <p className="account-panel-small">
              <button type="button" className="account-textlink" onClick={() => switchTo('forgot')}>{w.forgot}</button>
              <span className="account-panel-dot" aria-hidden="true">·</span>
              <button type="button" className="account-textlink" onClick={() => switchTo('create')}>{w.create}</button>
            </p>
          ) : (
            <>
          {mode === 'signin' && (
            <p className="account-panel-small">
              <button type="button" className="account-textlink" onClick={() => switchTo('forgot')}>{w.forgot}</button>
            </p>
          )}
          {mode === 'forgot' ? (
            <p className="account-panel-small">
              <button type="button" className="account-textlink" onClick={() => switchTo('signin')}>{w.backToSignIn}</button>
            </p>
          ) : (
            <p className="account-panel-small">
              {mode === 'create' ? w.haveAccount : w.noAccount}{' '}
              <button
                type="button"
                className="account-textlink"
                onClick={() => switchTo(mode === 'create' ? 'signin' : 'create')}
              >
                {mode === 'create' ? w.signIn : w.create}
              </button>
            </p>
          )}
            </>
          )}
          {/* What an account is for, said at the foot under a rule rather
              than above the fields (after C on /:lang/account-why-options). */}
          {mode !== 'forgot' && (
            <div className="account-panel-invite">
              <Rule className="account-panel-invite-rule" />
              <p><span className="account-panel-invite-mark" aria-hidden="true">*</span>{w.invite}</p>
            </div>
          )}
        </>
      ) : (
        <>
          <p className="account-note account-note--above">{note ?? w.codeNote}</p>
          <p className="account-note account-sent-to">{sentTo}</p>
          <label className="account-field-label" htmlFor="account-code">{w.code}</label>
          <Field
            id="account-code"
            ref={codeRef}
            className="account-input account-input--code"
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => typeCode(e.target.value)}
            disabled={busy}
          />
          <Button type="submit" disabled={busy}>{w.confirm}</Button>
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

// A new address, right after its code: the first and last names, the
// country, the password (twice) and the letter, its box left empty.
function Profile({ w, lang, onSaved }) {
  const { saveProfile, setPassword } = useAccount()
  const [firstName, setFirstName] = useState('')
  const [password, setPasswordText] = useState('')
  const [again, setAgain] = useState('')
  const [lastName, setLastName] = useState('')
  const [country, setCountry] = useState('')
  const [letter, setLetter] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    if (!firstName.trim()) return setError(w.missingName)
    if (!lastName.trim()) return setError(w.missingLastName)
    if (!country) return setError(w.missingCountry)
    const wrong = newPasswordError(w, password, again)
    if (wrong) return setError(wrong)
    setError(null)
    setBusy(true)
    // The password first: if it can't be saved, nothing is, and the step
    // stays as it is.
    const noPassword = await setPassword(password, lang)
    if (noPassword) {
      setBusy(false)
      return setError(noPassword)
    }
    // The portrait step comes next, once the profile is there.
    onSaved()
    const failed = await atLeast(saveProfile({ firstName: firstName.trim(), lastName: lastName.trim(), location: country, newsletter: letter, letterLang: letter ? lang : null }, lang))
    setBusy(false)
    if (failed) setError(failed)
  }

  return (
    <form className="account-form account-panel-form" onSubmit={submit} noValidate>
      <p className="account-panel-title">{w.newTitle}</p>
      <div className="account-panel-names">
        <div>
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
        </div>
        <div>
          <label className="account-field-label" htmlFor="account-last-name">{w.lastName}</label>
          <Field
            id="account-last-name"
            className="account-input"
            value={lastName}
            onChange={(e) => {
              setLastName(e.target.value)
              if (error) setError(null)
            }}
            placeholder={w.lastNamePlaceholder}
            autoComplete="family-name"
            maxLength={60}
            disabled={busy}
          />
        </div>
      </div>
      <label className="account-field-label" htmlFor="account-country">{w.country}</label>
      <Select
        id="account-country"
        className={`account-input${country ? '' : ' account-input--empty'}`}
        value={country}
        onChange={(e) => {
          setCountry(e.target.value)
          if (error) setError(null)
        }}
        autoComplete="country-name"
        disabled={busy}
      >
        <option value="" disabled>{w.pickCountry}</option>
        {countries(lang).map((c) => (
          <option key={c.value} value={c.value}>{c.label}</option>
        ))}
      </Select>
      <PasswordPair
        w={w}
        id="account-new-password"
        label={w.password}
        password={password}
        again={again}
        onPassword={(v) => {
          setPasswordText(v)
          if (error) setError(null)
        }}
        onAgain={(v) => {
          setAgain(v)
          if (error) setError(null)
        }}
        busy={busy}
      />
      <button type="button" className="account-check" role="checkbox" aria-checked={letter} onClick={() => setLetter(!letter)}>
        <span className={`account-box${letter ? ' account-box--on' : ''}`}>
          <DrawnFrame seed={3} wobble={WOBBLE} />
          {letter && <Tick />}
        </span>
        <span>
          <span className="account-check-title">{w.letter}</span>
          <span className="account-check-note">{w.letterNote}</span>
        </span>
      </button>
      <Button type="submit" disabled={busy}>{w.join}</Button>
      {error && <p className="account-error">{error}</p>}
    </form>
  )
}

// Right after the code for a forgotten password: the new one.
function NewPassword({ w, lang, onDone }) {
  const { setPassword } = useAccount()
  const [password, setPasswordText] = useState('')
  const [again, setAgain] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    const wrong = newPasswordError(w, password, again)
    if (wrong) return setError(wrong)
    setError(null)
    setBusy(true)
    const failed = await atLeast(setPassword(password, lang))
    setBusy(false)
    if (failed) return setError(failed)
    onDone()
  }

  return (
    <form className="account-form account-panel-form" onSubmit={submit} noValidate>
      <p className="account-panel-title">{w.forgotTitle}</p>
      <PasswordPair
        w={w}
        id="account-reset-password"
        label={w.newPassword}
        password={password}
        again={again}
        onPassword={(v) => {
          setPasswordText(v)
          if (error) setError(null)
        }}
        onAgain={(v) => {
          setAgain(v)
          if (error) setError(null)
        }}
        busy={busy}
        autoFocus
      />
      <Button type="submit" disabled={busy}>{w.save}</Button>
      {error && <p className="account-error">{error}</p>}
    </form>
  )
}

const monthYear = (iso, lang) =>
  iso ? new Date(iso).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : ''

// Signed in, the neighbour's card: their portrait (or the way to make one),
// their first name, what they are doing in it, since when they are here.
// Then their profile, the letter, the password and signing out.
function Menu({ w, lang, onPortrait }) {
  const { member, setNewsletter, signOut, deleteAccount } = useAccount()
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState(null)
  // Without portraits, nothing on the card speaks of one.
  const avatar = AVATARS_OPEN && member.avatarPath
  const remove = async () => {
    if (!window.confirm(w.confirmRemove)) return
    const failed = await deleteAccount(lang)
    if (failed) setError(failed)
  }
  return (
    <div className="account-panel-form">
      {!AVATARS_OPEN ? (
        // The first name and since when, no picture (A on
        // /:lang/no-avatar-options).
        <div className="account-card account-card--plain">
          <div className="account-card-words">
            <p className="account-panel-title account-panel-title--name">{member.firstName}</p>
            <p className="account-card-since">{w.since(monthYear(member.since, lang))}</p>
          </div>
        </div>
      ) : (
      <div className="account-card">
        <button type="button" className="account-card-portrait" onClick={onPortrait} aria-label={member.avatarPath ? w.redo : w.makePortrait}>
          {member.avatarPath ? (
            <img src={avatarUrl(member.avatarPath)} alt="" />
          ) : (
            <>
              <DrawnFrame seed={5} wobble={0.8} />
              <span className="account-card-plus">+</span>
            </>
          )}
        </button>
        <div className="account-card-words">
          <p className="account-panel-title account-panel-title--name">{member.firstName}</p>
          {member.activity && <p className="account-card-activity">{member.activity}</p>}
          <p className="account-card-since">{w.since(monthYear(member.since, lang))}</p>
          {!member.avatarPath && (
            <button type="button" className="account-textlink account-card-make" onClick={onPortrait}>{w.makePortrait}</button>
          )}
        </div>
      </div>
      )}
      <p className="account-panel-muted">{member.email}</p>
      {avatar && (
        <div className="account-panel-line account-panel-line--first">
          <span>{w.portrait}</span>
          <button type="button" className="section-link" onClick={onPortrait}>{w.redo}</button>
        </div>
      )}
      <div className={`account-panel-line${avatar ? '' : ' account-panel-line--first'}`}>
        <span>{w.profile}</span>
        {!editing && (
          <button type="button" className="section-link" onClick={() => setEditing(true)}>{w.edit}</button>
        )}
      </div>
      {editing && <Details w={w} lang={lang} onDone={() => setEditing(false)} />}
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
      <PasswordLine w={w} lang={lang} hasPassword={member.hasPassword} />
      {error && <p className="account-error">{error}</p>}
      <p className="account-panel-foot">
        <button type="button" className="account-textlink" onClick={signOut}>{w.signOut}</button>
        <button type="button" className="account-textlink account-panel-remove" onClick={remove}>{w.remove}</button>
      </p>
    </div>
  )
}

// The names and the country, opened under "Mon profil".
function Details({ w, lang, onDone }) {
  const { member, saveDetails } = useAccount()
  const [firstName, setFirstName] = useState(member.firstName ?? '')
  const [lastName, setLastName] = useState(member.lastName ?? '')
  const [country, setCountry] = useState(member.location ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const known = countries(lang).some((c) => c.value === country)

  const submit = async (e) => {
    e.preventDefault()
    if (!firstName.trim()) return setError(w.missingName)
    if (!lastName.trim()) return setError(w.missingLastName)
    if (!country) return setError(w.missingCountry)
    setError(null)
    setBusy(true)
    const failed = await atLeast(saveDetails({ firstName: firstName.trim(), lastName: lastName.trim(), location: country }, lang))
    setBusy(false)
    if (failed) return setError(failed)
    onDone()
  }

  const change = (set) => (e) => {
    set(e.target.value)
    if (error) setError(null)
  }

  return (
    <form className="account-form account-panel-details" onSubmit={submit} noValidate>
      <div className="account-panel-names">
        <div>
          <label className="account-field-label" htmlFor="account-edit-name">{w.firstName}</label>
          <Field id="account-edit-name" className="account-input" value={firstName} onChange={change(setFirstName)} autoComplete="given-name" maxLength={40} disabled={busy} />
        </div>
        <div>
          <label className="account-field-label" htmlFor="account-edit-last-name">{w.lastName}</label>
          <Field id="account-edit-last-name" className="account-input" value={lastName} onChange={change(setLastName)} autoComplete="family-name" maxLength={60} disabled={busy} />
        </div>
      </div>
      <label className="account-field-label" htmlFor="account-edit-country">{w.country}</label>
      <Select id="account-edit-country" className="account-input" value={country} onChange={change(setCountry)} autoComplete="country-name" disabled={busy}>
        {/* An imported neighbour's place may be no country of the list
            ("California"): it stays offered as it is. */}
        {!known && <option value={country}>{country || w.pickCountry}</option>}
        {countries(lang).map((c) => (
          <option key={c.value} value={c.value}>{c.label}</option>
        ))}
      </Select>
      <Button type="submit" disabled={busy}>{w.save}</Button>
      {error && <p className="account-error">{error}</p>}
      <p className="account-panel-small">
        <button type="button" className="account-textlink" onClick={onDone} disabled={busy}>{w.cancel}</button>
      </p>
    </form>
  )
}

// The portrait: a selfie and what they are doing, drawn by the draw-avatar
// function in the wall's style; the neighbour keeps the drawing or starts
// again (a few times a day). Shown right after the profile step, and from
// the card.
function Portrait({ w, lang, onDone }) {
  const { member, drawAvatar, keepAvatar } = useAccount()
  const [selfie, setSelfie] = useState(null) // { blob, url }
  const [activity, setActivity] = useState(member.activity ?? '')
  const [drawn, setDrawn] = useState(null) // { path, left }
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const input = useRef(null)

  const url = selfie?.url
  useEffect(() => () => url && URL.revokeObjectURL(url), [url])

  const pick = async (e) => {
    const chosen = e.target.files?.[0]
    e.target.value = ''
    if (!chosen) return
    setError(null)
    const read = await readSelfie(chosen, lang)
    if (read.error) return setError(read.error)
    setSelfie(read)
  }

  const draw = async (e) => {
    e.preventDefault()
    if (!selfie) return setError(w.noPhoto)
    setError(null)
    setBusy(true)
    const result = await drawAvatar(selfie.blob, activity.trim(), lang)
    setBusy(false)
    if (result.error) return setError(result.error)
    setDrawn(result)
  }

  const keep = async () => {
    setBusy(true)
    const failed = await atLeast(keepAvatar(drawn.path, activity.trim(), lang))
    setBusy(false)
    if (failed) return setError(failed)
    onDone()
  }

  return (
    <form className="account-form account-panel-form" onSubmit={draw} noValidate>
      <p className="account-panel-title">{w.portrait}</p>
      {drawn ? (
        <>
          <img className="account-portrait-drawn" src={avatarUrl(drawn.path)} alt="" />
          <Button type="button" onClick={keep} disabled={busy}>{w.keep}</Button>
          {error && <p className="account-error">{error}</p>}
          <p className="account-panel-small account-pair">
            <button
              type="button"
              className="account-textlink"
              onClick={() => setDrawn(null)}
              disabled={busy || drawn.left === 0}
            >
              {w.again}
            </button>
            <span className="account-panel-muted account-portrait-left">{w.left(drawn.left)}</span>
          </p>
        </>
      ) : (
        <>
          <p className="account-note">{busy ? w.drawing : w.portraitNote}</p>
          <button type="button" className={`account-portrait-photo${busy ? ' account-portrait-photo--busy' : ''}`} onClick={() => input.current?.click()} disabled={busy}>
            {url ? <img src={url} alt="" /> : <span>{w.pickPhoto}</span>}
            <DrawnFrame seed={6} wobble={WOBBLE} />
          </button>
          <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
          {url && !busy && (
            <p className="account-panel-small account-portrait-other">
              <button type="button" className="account-textlink" onClick={() => input.current?.click()}>{w.otherPhoto}</button>
            </p>
          )}
          <label className="account-field-label" htmlFor="account-activity">{w.activity}</label>
          <Field
            id="account-activity"
            className="account-input"
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            placeholder={w.activityPlaceholder}
            maxLength={80}
            disabled={busy}
          />
          <Button type="submit" disabled={busy}>{w.draw}</Button>
          {error && <p className="account-error">{error}</p>}
        </>
      )}
      <p className="account-panel-small">
        <button type="button" className="account-textlink" onClick={onDone} disabled={busy}>{member.avatarPath ? w.cancel : w.later}</button>
      </p>
    </form>
  )
}

// The password, in the signed-in panel: "Choisir" for a neighbour who
// signed in by code and has none yet, "Changer" otherwise; a click opens a
// field to type the new one.
function PasswordLine({ w, lang, hasPassword }) {
  const { setPassword } = useAccount()
  const [open, setOpen] = useState(false)
  const [password, setPasswordText] = useState('')
  const [again, setAgain] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [saved, setSaved] = useState(false)

  const save = async (e) => {
    e.preventDefault()
    const wrong = newPasswordError(w, password, again)
    if (wrong) return setError(wrong)
    setError(null)
    setBusy(true)
    const failed = await atLeast(setPassword(password, lang))
    setBusy(false)
    if (failed) return setError(failed)
    setOpen(false)
    setPasswordText('')
    setAgain('')
    setSaved(true)
  }

  return (
    <div className="account-panel-password">
      <div className="account-panel-line">
        <span>{w.password}</span>
        {!open && (
          <button
            type="button"
            className="section-link"
            onClick={() => {
              setOpen(true)
              setSaved(false)
            }}
          >
            {hasPassword ? w.changePassword : w.choose}
          </button>
        )}
      </div>
      {saved && <p className="account-panel-saved">{w.passwordSaved}</p>}
      {open && (
        <form className="account-form" onSubmit={save} noValidate>
          <PasswordPair
            w={w}
            id="account-change-password"
            label={w.newPassword}
            password={password}
            again={again}
            onPassword={(v) => {
              setPasswordText(v)
              if (error) setError(null)
            }}
            onAgain={(v) => {
              setAgain(v)
              if (error) setError(null)
            }}
            busy={busy}
            autoFocus
          />
          <Button type="submit" disabled={busy}>{w.save}</Button>
          {error && <p className="account-error">{error}</p>}
        </form>
      )}
    </div>
  )
}
