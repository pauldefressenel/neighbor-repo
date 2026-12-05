import { useParams } from 'react-router-dom'
import options from './accountIconOptions'
import languageIcon from './languageIcons'
import './AccountIconsPage.css'

// TEMPORARY: proposals for the account icon, /:lang/account-icons, each
// drawn like the language switch (accountIconOptions.js). Each letter shows
// the header's end at its real size, as it is and in red (open), then the
// two icons side by side, five times larger. Delete this file, its CSS, the
// options file and the route once one is chosen (and only when asked).

function Icon({ icon, scale = 1 }) {
  return (
    <svg width={icon.width * scale} height={icon.height * scale} viewBox={icon.viewBox} fill="none" aria-hidden="true">
      <path d={icon.d} stroke="currentColor" strokeWidth={icon.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function HeaderEnd({ icon, word, other, active }) {
  return (
    <div className="aicons-end">
      <span className={`section-link aicons-link${active ? ' section-link--active' : ''}`}>
        <Icon icon={icon} />
        {word}
      </span>
      <span className="aicons-lang">
        <Icon icon={languageIcon} />
        {other}
      </span>
    </div>
  )
}

export default function AccountIconsPage() {
  const { lang } = useParams()
  const word = lang === 'fr' ? 'Compte' : 'Account'
  const other = lang === 'fr' ? 'EN' : 'FR'
  return (
    <div className="aicons">
      {Object.entries(options).map(([letter, icon]) => (
        <section key={letter} className="aicons-option">
          <div className="aicons-letter">{letter}</div>
          <div className="aicons-row">
            <div className="aicons-real">
              <HeaderEnd icon={icon} word={word} other={other} />
              <HeaderEnd icon={icon} word={word} other={other} active />
            </div>
            <div className="aicons-big">
              <Icon icon={icon} scale={5} />
              <Icon icon={languageIcon} scale={5} />
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}
