import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAccount } from './account'
import { avatarUrl, supabase } from './supabase'
import { shortDate } from '../shared/dates.js'
import { countries } from './countries'
import DrawnFrame from './DrawnFrame'
import Rule from './Rule'
import './AccountDrawer.css'
import './AccountPanel.css'
import './Comments.css'
import './ProfileOptionsPage.css'

// TEMPORARY: what a signed-in neighbour gets to see and change of their
// account, /:lang/profile-options. Each letter uses the real profile of
// whoever is signed in (sign in first), and nothing on it saves. Delete this
// file, its CSS and its route once one is chosen (and only when asked).

const W = {
  fr: {
    hello: (n) => `Bonjour, ${n}`,
    myProfile: 'Mon profil',
    myAccount: 'Mon compte',
    profile: 'Profil',
    account: 'Compte',
    firstName: 'Prénom',
    lastName: 'Nom',
    country: 'Pays',
    email: 'Adresse e-mail',
    password: 'Mot de passe',
    letter: 'La lettre du Neighbor',
    yes: 'Oui',
    no: 'Non',
    edit: 'Modifier',
    change: 'Changer',
    save: 'Enregistrer',
    signOut: 'Se déconnecter',
    remove: 'Supprimer mon compte',
    since: (d) => `Voisin depuis ${d}`,
    comments: 'Mes commentaires',
    noComments: 'Pas encore de commentaire.',
    editProfile: 'Modifier mon profil',
  },
  en: {
    hello: (n) => `Hello, ${n}`,
    myProfile: 'My profile',
    myAccount: 'My account',
    profile: 'Profile',
    account: 'Account',
    firstName: 'First name',
    lastName: 'Last name',
    country: 'Country',
    email: 'E-mail address',
    password: 'Password',
    letter: 'The Neighbor’s newsletter',
    yes: 'Yes',
    no: 'No',
    edit: 'Edit',
    change: 'Change',
    save: 'Save',
    signOut: 'Sign out',
    remove: 'Delete my account',
    since: (d) => `Neighbor since ${d}`,
    comments: 'My comments',
    noComments: 'No comments yet.',
    editProfile: 'Edit my profile',
  },
}

const OPTIONS = {
  A: 'Everything in the panel: each line can be changed where it is',
  B: 'The panel stays short and leads to a My account page, set as a form in sections',
  C: 'A profile page as the neighbour’s card: portrait, name, country, their comments; editing opens the fields',
  D: 'The same page in two columns: the card on the left, the settings on the right',
  E: 'The panel with two tabs, Profile and Account',
}

const monthYear = (iso, lang) =>
  iso ? new Date(iso).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : ''

function Choice({ w, on }) {
  return (
    <span className="account-choice">
      {[
        [true, w.yes],
        [false, w.no],
      ].map(([v, label], i) => (
        <span key={label} className="account-choice-item">
          {i > 0 && <span className="account-choice-slash">/</span>}
          <span className={`section-link${on === v ? ' section-link--active' : ''}`}>{label}</span>
        </span>
      ))}
    </span>
  )
}

function Line({ label, value, action }) {
  return (
    <div className="account-panel-line pro-line">
      <span>
        <span className="pro-line-label">{label}</span>
        {value != null && <span className="pro-line-value">{value}</span>}
      </span>
      {action}
    </div>
  )
}

function Panel({ children }) {
  return (
    <div className="account-panel pro-panel">
      <DrawnFrame tail={40} tailSize={0.6} />
      <div className="account-panel-form">{children}</div>
    </div>
  )
}

function Input({ label, value, select, lang }) {
  return (
    <label className="pro-field">
      <span className="account-field-label">{label}</span>
      <span className={`account-panel-field${select ? ' account-panel-select' : ''}`}>
        {select ? (
          <select className="account-input" defaultValue={value ?? ''}>
            {countries(lang).map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        ) : (
          <input className="account-input" defaultValue={value ?? ''} />
        )}
        <DrawnFrame seed={1} wobble={0.5} />
      </span>
    </label>
  )
}

function Button({ children }) {
  return (
    <span className="account-panel-button pro-button">
      <DrawnFrame fill seed={2} wobble={0.5} />
      <span>{children}</span>
    </span>
  )
}

function Portrait({ p, size = 120 }) {
  return p.avatar_path ? (
    <img className="pro-portrait" src={avatarUrl(p.avatar_path)} alt="" width={size} height={size} />
  ) : (
    <span className="pro-portrait pro-portrait--none" style={{ width: size, height: size }}>
      <DrawnFrame seed={5} wobble={0.8} />
      {p.first_name?.[0]}
    </span>
  )
}

const countryName = (p, lang) => countries(lang).find((c) => c.value === p.location)?.label ?? p.location ?? '—'

function ShortPanel({ w, p }) {
  return (
    <Panel>
      <p className="account-panel-title account-panel-title--name">{p.first_name}</p>
      <p className="account-panel-muted">{p.email}</p>
      <div className="account-panel-line">
        <span className="pro-link">{w.myAccount} →</span>
      </div>
      <span className="account-textlink account-panel-signout">{w.signOut}</span>
    </Panel>
  )
}

function Settings({ w, p, lang }) {
  return (
    <>
      <h3 className="pro-section">{w.profile}</h3>
      <div className="account-panel-names">
        <Input label={w.firstName} value={p.first_name} />
        <Input label={w.lastName} value={p.last_name} />
      </div>
      <Input label={w.country} value={p.location} select lang={lang} />
      <Button>{w.save}</Button>
      <h3 className="pro-section">{w.account}</h3>
      <Line label={w.email} value={p.email} />
      <Line label={w.password} value="••••••••" action={<span className="section-link">{w.change}</span>} />
      <Line label={w.letter} action={<Choice w={w} on={p.newsletter} />} />
      <p className="pro-foot">
        <span className="account-textlink">{w.signOut}</span>
        <span className="account-textlink pro-remove">{w.remove}</span>
      </p>
    </>
  )
}

function Card({ w, p, lang, comments }) {
  return (
    <div className="pro-card">
      <Portrait p={p} size={140} />
      <h2 className="pro-name">{[p.first_name, p.last_name].filter(Boolean).join(' ')}</h2>
      <p className="pro-meta">{countryName(p, lang)}</p>
      <p className="pro-meta pro-meta--faint">{w.since(monthYear(p.created_at, lang))}</p>
      <span className="account-textlink pro-edit">{w.editProfile}</span>
      <Comments w={w} comments={comments} lang={lang} />
    </div>
  )
}

function Comments({ w, comments, lang }) {
  return (
    <div className="pro-comments">
      <Rule />
      <h3 className="pro-section">{w.comments}</h3>
      {comments.length === 0 && <p className="pro-meta pro-meta--faint">{w.noComments}</p>}
      {comments.map((c) => (
        <div key={c.id} className="pro-comment">
          <span className="comment-date">{shortDate(c.created_at, lang)}</span>
          <p>{c.body}</p>
        </div>
      ))}
    </div>
  )
}

function Option({ letter, w, p, lang, comments }) {
  switch (letter) {
    case 'A':
      return (
        <div className="pro-stage pro-stage--panel">
          <Panel>
            <p className="account-panel-title account-panel-title--name">{p.first_name}</p>
            <p className="account-panel-muted">{p.email}</p>
            <Line label={w.firstName} value={p.first_name} action={<span className="section-link">{w.edit}</span>} />
            <Line label={w.lastName} value={p.last_name ?? '—'} action={<span className="section-link">{w.edit}</span>} />
            <Line label={w.country} value={countryName(p, lang)} action={<span className="section-link">{w.edit}</span>} />
            <Line label={w.password} action={<span className="section-link">{w.change}</span>} />
            <Line label={w.letter} action={<Choice w={w} on={p.newsletter} />} />
            <p className="pro-foot">
              <span className="account-textlink">{w.signOut}</span>
              <span className="account-textlink pro-remove">{w.remove}</span>
            </p>
          </Panel>
        </div>
      )
    case 'B':
      return (
        <>
          <div className="pro-stage pro-stage--panel">
            <ShortPanel w={w} p={p} />
          </div>
          <div className="pro-page pro-page--narrow">
            <h2 className="pro-title">{w.myAccount}</h2>
            <Settings w={w} p={p} lang={lang} />
          </div>
        </>
      )
    case 'C':
      return (
        <>
          <div className="pro-stage pro-stage--panel">
            <ShortPanel w={{ ...w, myAccount: w.myProfile }} p={p} />
          </div>
          <div className="pro-page pro-page--narrow pro-centred">
            <Card w={w} p={p} lang={lang} comments={comments} />
          </div>
        </>
      )
    case 'D':
      return (
        <div className="pro-page pro-two">
          <Card w={w} p={p} lang={lang} comments={comments} />
          <div className="pro-two-right">
            <Settings w={w} p={p} lang={lang} />
          </div>
        </div>
      )
    case 'E':
      return (
        <div className="pro-stage pro-stage--panel pro-tabs-pair">
          {[w.profile, w.account].map((tab) => (
            <Panel key={tab}>
              <p className="account-panel-title account-panel-title--name">{p.first_name}</p>
              <div className="pro-tabs">
                {[w.profile, w.account].map((t) => (
                  <span key={t} className={`section-link${t === tab ? ' section-link--active' : ''}`}>{t}</span>
                ))}
              </div>
              {tab === w.profile ? (
                <>
                  <div className="account-panel-names">
                    <Input label={w.firstName} value={p.first_name} />
                    <Input label={w.lastName} value={p.last_name} />
                  </div>
                  <Input label={w.country} value={p.location} select lang={lang} />
                  <Button>{w.save}</Button>
                </>
              ) : (
                <>
                  <Line label={w.email} value={p.email} />
                  <Line label={w.password} action={<span className="section-link">{w.change}</span>} />
                  <Line label={w.letter} action={<Choice w={w} on={p.newsletter} />} />
                  <p className="pro-foot">
                    <span className="account-textlink">{w.signOut}</span>
                    <span className="account-textlink pro-remove">{w.remove}</span>
                  </p>
                </>
              )}
            </Panel>
          ))}
        </div>
      )
    default:
      return null
  }
}

export default function ProfileOptionsPage() {
  const { lang } = useParams()
  const w = W[lang] ?? W.en
  const { ready, member } = useAccount()
  const [profile, setProfile] = useState(null)
  const [comments, setComments] = useState([])

  // Signed out, a neighbour from the public list stands in, with a made-up
  // last name and address.
  useEffect(() => {
    if (!ready || member) return
    supabase
      .from('neighbours')
      .select('first_name, avatar_path, location, created_at')
      .not('avatar_path', 'is', null)
      .limit(1)
      .then(({ data }) => data?.[0] && setProfile({ ...data[0], last_name: 'Martin', newsletter: true, email: 'voisin@exemple.fr' }))
  }, [ready, member])

  useEffect(() => {
    if (!member?.id) return
    supabase
      .from('profiles')
      .select('first_name, last_name, location, avatar_path, newsletter, created_at')
      .eq('id', member.id)
      .maybeSingle()
      .then(({ data }) => setProfile(data))
    supabase
      .from('article_comments')
      .select('id, body, created_at')
      .eq('user_id', member.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => setComments(data ?? []))
  }, [member?.id])

  if (!ready) return <div className="pro" />
  if (!profile) return <div className="pro" />
  const p = member ? { ...profile, email: member.email } : profile

  return (
    <div className="pro">
      {Object.entries(OPTIONS).map(([letter, note]) => (
        <section key={letter} className="pro-option">
          <div className="pro-head">
            <span className="pro-letter">{letter}</span>
            <span className="pro-note">{note}</span>
          </div>
          <Option letter={letter} w={w} p={p} lang={lang} comments={comments} />
        </section>
      ))}
    </div>
  )
}
