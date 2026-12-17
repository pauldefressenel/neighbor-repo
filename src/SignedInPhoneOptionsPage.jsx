import { useState } from 'react'
import { useParams } from 'react-router-dom'
import AccountHome from './AccountHome'
import { AccountContext } from './account'
import './AccountPanel.css'
import './SignedInPhoneOptionsPage.css'

// TEMPORARY: the account panel signed in, on phones,
// /:lang/signed-in-phone-options. Each letter is a phone's screen, the
// sheet risen from its foot over the menu it is opened from, with the real
// panel (AccountHome.jsx) on a stand-in neighbour whose changes stay here.
// Delete this file, its CSS and its route once one is chosen (and only
// when asked).

const COPY = {
  fr: { profile: 'Mon profil', edit: 'Modifier', save: 'Enregistrer', firstName: 'Prénom', lastName: 'Nom', country: 'Pays', password: 'Mot de passe', changePassword: 'Changer', choose: 'Choisir', newPassword: 'Nouveau mot de passe', shortPassword: 'Le mot de passe doit faire au moins 6 caractères.', passwordSaved: 'Mot de passe enregistré.', missingName: 'Dites-nous votre prénom.', missingLastName: 'Dites-nous votre nom.', missingCountry: 'Dites-nous où vous vivez.', pickCountry: 'Choisir un pays', backToSignIn: 'Retour', signOut: 'Se déconnecter', remove: 'Supprimer mon compte', confirmRemove: 'Supprimer ?', yes: 'Oui', no: 'Non', editLower: 'modifier', games: 'Les jeux', exquisite: 'cadavre exquis', readComment: 'Lire et commenter', comments: (n) => `${n} commentaire${n > 1 ? 's' : ''}`, letterShort: 'La newsletter', or: 'ou', emailLabel: 'E-mail', motifs: 'Motifs', clickOn: 'Cliquer dessus' },
  en: { profile: 'My profile', edit: 'Edit', save: 'Save', firstName: 'First name', lastName: 'Last name', country: 'Country', password: 'Password', changePassword: 'Change', choose: 'Choose', newPassword: 'New password', shortPassword: 'The password needs at least 6 characters.', passwordSaved: 'Password saved.', missingName: 'Tell us your first name.', missingLastName: 'Tell us your last name.', missingCountry: 'Tell us where you live.', pickCountry: 'Choose a country', backToSignIn: 'Back', signOut: 'Sign out', remove: 'Delete my account', confirmRemove: 'Delete?', yes: 'Yes', no: 'No', editLower: 'edit', games: 'The games', exquisite: 'exquisite corpse', readComment: 'Read and comment', comments: (n) => `${n} comment${n === 1 ? '' : 's'}`, letterShort: 'The newsletter', or: 'or', emailLabel: 'E-mail', motifs: 'Motifs', clickOn: 'Tap them' },
}

function StandIn({ lang }) {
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
  return (
    <AccountContext.Provider value={account}>
      <AccountHome w={COPY[lang] ?? COPY.en} lang={lang} />
    </AccountContext.Provider>
  )
}

// What lies under the sheet: the phone's header and its open menu, the
// page whitened.
function Under({ lang }) {
  const names = lang === 'fr'
    ? ['Compte', 'A la une', 'Essais & critiques', 'Prose & poésie', 'Portraits', 'Manifeste', 'Jeux']
    : ['Account', 'Top stories', 'Essays & critiques', 'Prose & poetry', 'Portraits', 'Manifesto', 'Games']
  return (
    <div className="sip-under" aria-hidden="true">
      <div className="sip-head">
        <span className="sip-mark">The Neighbor</span>
      </div>
      <ul className="sip-menu">
        {names.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </div>
  )
}

const OPTIONS = {
  // A: the wide screens' panel as it is, in the sheet; with no pointer on
  // a phone, the chevrons stay.
  A: 'plain',
  // B: the name closed by the page titles' asterisk, as the sign-in sheet's
  // title is; the lines a size up for the thumb.
  B: 'mark',
  // C: the whole screen under the header, as the menu it is opened from;
  // all in the middle, more room between the lines.
  C: 'full',
  // D: as B, « Mon profil » rising as a second sheet over the first.
  D: 'stack',
  // E: on the left, each line over a drawn rule, its chevron at the right
  // edge, as a list of settings.
  E: 'rows',
}

export default function SignedInPhoneOptionsPage() {
  const { lang } = useParams()
  return (
    <div className="sip-page">
      {Object.entries(OPTIONS).map(([letter, v]) => (
        <section key={letter} className="sip-option">
          <p className="sip-letter">{letter}</p>
          <div className="sip-phone">
            <Under lang={lang} />
            <div className={`sip-sheet sip-${v}`}>
              <span className="sip-close" aria-hidden="true">
                <svg width="18" height="18" viewBox="2 2 16 16" fill="none">
                  <path d="M4.5 4.5 C8.2 8.3 11.9 11.8 15.5 15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <path d="M15.5 4.5 C11.8 8.1 8.3 11.9 4.5 15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </span>
              <StandIn lang={lang} />
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}
