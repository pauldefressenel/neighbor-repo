import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MOTIFS, PASSWORD_MIN, useAccount } from './account'
import Arrow from './Arrow'
import { SomeMenuDoodles } from './GamesPage'
import { countries } from './countries'
import { GAMES_OPEN, rubriqueOf } from './sections'
import { client } from './sanity/client'
import { supabase } from './supabase'
import './AccountHome.css'

// The account panel signed in, on wide screens (chosen as A on the
// comparison page /:lang/signed-in-options, 2026-12-17). Two views in one
// bubble:
// - Home: the first name, then « Mon profil », the games, reading and
//   commenting (with how many comments one has written) and the newsletter
//   (oui ou non), each in the nav's capitals over a grey line; under the
//   pointer a line turns red and a chevron comes in. At the foot, signing
//   out and deleting the account. Two of the phone menu's doodles, the
//   neighbour's motifs, lie in it, and can be picked up and put anywhere.
// - Profile (« Mon profil »): a back arrow and the first name, then the
//   fiche: first name, name, country (« Modifier », level with « Prénom »,
//   turns the three into fields on drawn lines and says « Enregistrer »),
//   the address, the password (« Changer » opens a short field) and the
//   motifs (a click on one turns it to the next of five; « Changer » at the
//   right, which does nothing itself, says « Cliquer dessus » under the
//   pointer and draws an arrow to them).
// From one to the other, the view going fades at once and the new one's
// lines rise one after the other while the bubble's height eases.
// Phones keep AccountPanel.jsx's Menu until their own version is settled.

// The next of the five after `shape`, skipping `other`.
const nextMotif = (shape, other) => {
  let i = MOTIFS.indexOf(shape)
  do i = (i + 1) % MOTIFS.length
  while (MOTIFS[i] === other)
  return MOTIFS[i]
}

const Motif = ({ shape, size = 30 }) => <SomeMenuDoodles key={shape} places={[[shape, 50, 50, size, 0]]} />

const SWAP_MS = 620

export default function AccountHome({ w, lang, onClose }) {
  const [profile, setProfile] = useState(false)
  const [prev, setPrev] = useState(null)
  const [n, setN] = useState(0)
  const inner = useRef(null)
  const [height, setHeight] = useState(null)

  // The bubble's height follows the view in it, easing (AccountHome.css).
  useLayoutEffect(() => {
    const el = inner.current
    if (!el) return
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [profile])

  useEffect(() => {
    if (prev == null) return
    const timer = setTimeout(() => setPrev(null), SWAP_MS)
    return () => clearTimeout(timer)
  }, [prev, n])

  const go = (to) => {
    if (to === profile) return
    setN((k) => k + 1)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setProfile(to)
    setPrev(profile)
    setProfile(to)
  }

  const view = (isProfile) =>
    isProfile ? <Profile w={w} lang={lang} onBack={() => go(false)} /> : <Home w={w} lang={lang} onProfile={() => go(true)} onClose={onClose} />

  return (
    <div className="ah-swap" style={height != null ? { height } : undefined}>
      {prev != null && (
        <div key={`out-${n}`} className="ah-view ah-going" aria-hidden="true" inert>{view(prev)}</div>
      )}
      <div ref={inner} key={`in-${n}`} className={`ah-view${n ? ' ah-coming' : ''}`}>{view(profile)}</div>
    </div>
  )
}

// A line of the home view: its name in the nav's capitals, a grey line
// under it. The whole line leads somewhere (`go`: a page's address, or a
// function), and a chevron comes in under the pointer; without `go` it is
// words alone.
function Line({ children, sub, go, onClose }) {
  const navigate = useNavigate()
  const follow = () => {
    if (typeof go === 'function') return go()
    onClose?.()
    navigate(go)
  }
  const inside = (
    <>
      {children}
      <span className="ah-arrow" aria-hidden="true"><Arrow /></span>
    </>
  )
  return (
    <div className={`ah-item${go ? ' ah-item--go' : ''}`} onClick={go ? follow : undefined}>
      {typeof go === 'string' ? (
        <Link
          to={go}
          className="section-link ah-go"
          onClick={(e) => {
            e.stopPropagation()
            onClose?.()
          }}
        >
          {inside}
        </Link>
      ) : go ? (
        <button type="button" className="section-link ah-go">{inside}</button>
      ) : (
        <span className="section-link">{children}</span>
      )}
      {sub != null && <p className="ah-sub">{sub}</p>}
    </div>
  )
}

// The newest article in the site's language, where « Lire et commenter »
// leads (its address, or null while it is asked; A la Une meanwhile).
function useLatestArticle(lang) {
  const [found, setFound] = useState({ lang: null, to: null })
  useEffect(() => {
    let live = true
    client
      .fetch('*[_type == "article" && language == $lang && defined(slug.current)] | order(publishedAt desc)[0]{ "slug": slug.current, section }', { lang })
      .then((a) => live && a && setFound({ lang, to: `/${lang}/${rubriqueOf(a.section)}/${a.slug}` }))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [lang])
  return found.lang === lang ? found.to : null
}

// How many comments the neighbour has written, from Supabase (null while
// it is asked).
function useCommentCount(id) {
  const [count, setCount] = useState({ id: null, n: null })
  useEffect(() => {
    if (!id) return
    let live = true
    supabase
      .from('comments')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', id)
      .then(({ count: n, error }) => live && !error && setCount({ id, n }))
    return () => {
      live = false
    }
  }, [id])
  return count.id === id ? count.n : null
}

// The motifs can be picked up and put anywhere in the panel; where they
// are dropped is kept with the account.
function useDragMotifs(ref, onDrop) {
  const drop = useRef(onDrop)
  useEffect(() => {
    drop.current = onDrop
  })
  useEffect(() => {
    const box = ref.current
    if (!box) return
    const down = (e) => {
      const el = e.target.closest('.ge-doodle')
      if (!el || !box.contains(el)) return
      const i = [...box.querySelectorAll('.ah-motifs .ge-doodle')].indexOf(el)
      if (i < 0) return
      e.preventDefault()
      const r = box.getBoundingClientRect()
      const start = { x: e.clientX, y: e.clientY, left: parseFloat(el.style.left), top: parseFloat(el.style.top) }
      el.classList.add('ah-dragging')
      el.setPointerCapture(e.pointerId)
      const clamp = (v) => Math.round(Math.min(100, Math.max(0, v)) * 10) / 10
      let at = [start.left, start.top]
      const move = (ev) => {
        at = [clamp(start.left + ((ev.clientX - start.x) / r.width) * 100), clamp(start.top + ((ev.clientY - start.y) / r.height) * 100)]
        el.style.left = `${at[0]}%`
        el.style.top = `${at[1]}%`
      }
      const up = () => {
        el.classList.remove('ah-dragging')
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerup', up)
        el.removeEventListener('pointercancel', up)
        if (at[0] !== start.left || at[1] !== start.top) drop.current(i, at)
      }
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerup', up)
      el.addEventListener('pointercancel', up)
    }
    box.addEventListener('pointerdown', down)
    return () => box.removeEventListener('pointerdown', down)
  }, [ref])
}

function Home({ w, lang, onProfile, onClose }) {
  const { member, setNewsletter, setMotifs, signOut, deleteAccount } = useAccount()
  const [error, setError] = useState(null)
  const count = useCommentCount(member.id)
  const latest = useLatestArticle(lang)
  const ref = useRef(null)
  const { shapes, spots } = member.motifs
  useDragMotifs(ref, (i, at) => setMotifs({ shapes, spots: spots.map((s, k) => (k === i ? at : s)) }))

  const remove = async () => {
    if (!window.confirm(w.confirmRemove)) return
    const failed = await deleteAccount(lang)
    if (failed) setError(failed)
  }

  return (
    <div ref={ref} className="account-panel-form ah-home">
      <span className="ah-motifs">
        <SomeMenuDoodles key={shapes.join()} places={[[shapes[0], ...spots[0], 42, 0], [shapes[1], ...spots[1], 36, 0]]} />
      </span>
      <p className="ah-name">{member.firstName}</p>
      <div className="ah-first">
        <Line sub={w.editLower} go={onProfile}>{w.profile}</Line>
      </div>
      <div className="ah-next" />
      <Line sub={w.exquisite} go={GAMES_OPEN ? `/${lang}/games` : null} onClose={onClose}>{w.games}</Line>
      <Line sub={count == null ? '\u00a0' : w.comments(count)} go={latest ?? `/${lang}`} onClose={onClose}>{w.readComment}</Line>
      <div className="ah-item">
        <span className="section-link">{w.letterShort}</span>
        <p className="ah-sub">
          <span className="ah-yesno">
            {[
              [true, w.yes],
              [false, w.no],
            ].map(([v, label], i) => (
              <span key={label}>
                {i > 0 && <span className="ah-or">{w.or}</span>}
                <button
                  type="button"
                  className={`ah-choice${member.newsletter === v ? ' ah-choice--on' : ''}`}
                  aria-pressed={member.newsletter === v}
                  onClick={() => setNewsletter(v)}
                >
                  {label.toLowerCase()}
                </button>
              </span>
            ))}
          </span>
        </p>
      </div>
      {error && <p className="account-error">{error}</p>}
      <div className="ah-foot">
        <button type="button" className="section-link ah-out" onClick={signOut}>{w.signOut}</button>
        <button type="button" className="ah-remove" onClick={remove}>{w.remove}</button>
      </div>
    </div>
  )
}

// A word that changes (« Modifier » to « Enregistrer » and back): the old
// one fades out, then the new one fades in, in place.
function Swap({ text }) {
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
    <span className="ah-word">
      {old != null && <span key={`o-${old}`} className="ah-word-old" aria-hidden="true">{old}</span>}
      <span key={`n-${shown}`} className={old != null ? 'ah-word-in' : undefined}>{shown}</span>
    </span>
  )
}

// A value turned into a field on a drawn line, which draws itself in.
const Field = ({ short = false, ...props }) => (
  <span className={`ah-field${short ? ' ah-field--short' : ''}`}>
    <input {...props} />
  </span>
)

function Profile({ w, lang, onBack }) {
  const { member, saveDetails, setPassword, setMotifs } = useAccount()
  const [editing, setEditing] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [country, setCountry] = useState('')
  const [pw, setPw] = useState(null) // the new password while it is typed
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [saved, setSaved] = useState(null)
  const list = countries(lang)
  const countryName = list.find((c) => c.value === member.location)?.label ?? member.location ?? ''
  const known = list.some((c) => c.value === country)
  const [a, b] = member.motifs.shapes
  const turn = (shapes) => setMotifs({ ...member.motifs, shapes })

  const fail = (message) => {
    setError(message)
    setBusy(false)
  }

  const details = async () => {
    if (!editing) {
      setFirstName(member.firstName ?? '')
      setLastName(member.lastName ?? '')
      setCountry(member.location ?? '')
      setError(null)
      setSaved(null)
      return setEditing(true)
    }
    if (!firstName.trim()) return setError(w.missingName)
    if (!lastName.trim()) return setError(w.missingLastName)
    if (!country) return setError(w.missingCountry)
    setBusy(true)
    const failed = await saveDetails({ firstName: firstName.trim(), lastName: lastName.trim(), location: country }, lang)
    if (failed) return fail(failed)
    setBusy(false)
    setError(null)
    setEditing(false)
  }

  const password = async () => {
    if (pw == null) {
      setError(null)
      setSaved(null)
      return setPw('')
    }
    if (pw.length < PASSWORD_MIN) return setError(w.shortPassword)
    setBusy(true)
    const failed = await setPassword(pw, lang)
    if (failed) return fail(failed)
    setBusy(false)
    setError(null)
    setPw(null)
    setSaved(w.passwordSaved)
  }

  const typed = (set) => (e) => {
    set(e.target.value)
    if (error) setError(null)
  }

  return (
    <form
      className="account-panel-form ah-profile"
      onSubmit={(e) => {
        e.preventDefault()
        if (pw != null) password()
        else if (editing) details()
      }}
      noValidate
    >
      <div className="ah-top">
        <button type="button" className="ah-back" onClick={onBack} aria-label={w.backToSignIn}><Arrow /></button>
        <p className="ah-name">{member.firstName}</p>
      </div>
      <dl className="ah-list">
        <div>
          <dt className="ah-dt-edit">
            {w.firstName}
            <button type="button" className="section-link ah-edit" onClick={details} disabled={busy}><Swap text={editing ? w.save : w.edit} /></button>
          </dt>
          <dd>{editing ? <Field value={firstName} onChange={typed(setFirstName)} autoComplete="given-name" maxLength={40} disabled={busy} aria-label={w.firstName} /> : member.firstName}</dd>
        </div>
        <div>
          <dt>{w.lastName}</dt>
          <dd>{editing ? <Field value={lastName} onChange={typed(setLastName)} autoComplete="family-name" maxLength={60} disabled={busy} aria-label={w.lastName} /> : member.lastName}</dd>
        </div>
        <div>
          <dt>{w.country}</dt>
          <dd>
            {editing ? (
              <span className="ah-field">
                <select value={country} onChange={typed(setCountry)} autoComplete="country-name" disabled={busy} aria-label={w.country}>
                  {/* An imported neighbour's place may be no country of the
                      list ("California"): it stays offered as it is. */}
                  {!known && <option value={country}>{country || w.pickCountry}</option>}
                  {list.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </span>
            ) : (
              countryName
            )}
          </dd>
        </div>
        <div>
          <dt>{w.emailLabel}</dt>
          <dd className="ah-email">{member.email}</dd>
        </div>
        <div>
          <dt>{w.password}</dt>
          <dd>
            {pw != null ? (
              <Field short type="password" value={pw} onChange={typed(setPw)} autoComplete="new-password" autoFocus disabled={busy} aria-label={w.newPassword} />
            ) : (
              member.hasPassword ? '••••••••' : ''
            )}
            <button type="button" className="section-link ah-edit" onClick={password} disabled={busy}>
              <Swap text={pw != null ? w.save : member.hasPassword ? w.changePassword : w.choose} />
            </button>
          </dd>
        </div>
        <div>
          <dt>{w.motifs}</dt>
          <dd className="ah-picker">
            <span className="ah-two">
              <button type="button" className="ah-motif" onClick={() => turn([nextMotif(a, b), b])} aria-label={w.changePassword}><Motif shape={a} /></button>
              <button type="button" className="ah-motif" onClick={() => turn([a, nextMotif(b, a)])} aria-label={w.changePassword}><Motif shape={b} /></button>
            </span>
            <svg className="ah-pointhead" viewBox="0 0 10 12" aria-hidden="true">
              <path d="M 8.5 1.5 C 6 3.5, 3.5 5, 1.5 6 C 3.5 7, 6 8.6, 8.8 10.5" />
            </svg>
            <svg className="ah-pointto" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
              <path d="M 99 6.5 C 70 5, 40 7.5, 2 6" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="ah-changeword" aria-hidden="true">
              <span className="ah-cw-rest">{w.changePassword}</span>
              <span className="ah-cw-over">{w.clickOn}</span>
            </span>
          </dd>
        </div>
      </dl>
      {error && <p className="account-error">{error}</p>}
      {saved && !error && <p className="account-panel-saved">{saved}</p>}
    </form>
  )
}
