import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import DrawnFrame from './DrawnFrame'
import './AccountDrawer.css'
import './AccountPanel.css'
import './PanelOptionsPage.css'

// TEMPORARY: fonts for the account panel's title, /:lang/panel-options.
// Each letter is the panel at its real size, as it is now (drawn bubble,
// field and button), its title in another font, at the size where it reads
// as large as the others. The fonts not already on the site are loaded from
// Google Fonts by this page alone. Delete this file, its CSS and its route
// once one is chosen (and only when asked).
const FONTS = {
  A: { family: 'Fraunces', size: 22, opsz: 72, note: 'Fraunces (now)' },
  B: { family: 'Newsreader', size: 24, opsz: 72, note: 'Newsreader' },
  C: { family: 'EB Garamond', size: 24, note: 'EB Garamond' },
  D: { family: 'Cormorant Garamond', size: 26, weight: 500, note: 'Cormorant Garamond' },
  E: { family: 'Instrument Serif', size: 26, note: 'Instrument Serif' },
  F: { family: 'Libre Caslon Text', size: 20, note: 'Libre Caslon' },
  G: { family: 'Playfair Display', size: 22, note: 'Playfair Display' },
  H: { family: 'Crimson Pro', size: 24, note: 'Crimson Pro' },
  I: { family: 'DM Serif Display', size: 22, note: 'DM Serif Display' },
  J: { family: 'Lora', size: 21, note: 'Lora' },
}

const LINK =
  'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500&family=Instrument+Serif&family=Libre+Caslon+Text&family=Playfair+Display&family=Crimson+Pro&family=DM+Serif+Display&family=Lora&display=swap'

const WORDS = {
  fr: { title: 'Se connecter', email: 'Adresse e-mail', placeholder: 'vous@exemple.fr', button: 'Recevoir un code', small: 'Pas encore voisin ?', link: 'Créer un compte' },
  en: { title: 'Sign in', email: 'E-mail address', placeholder: 'you@example.com', button: 'Get a code', small: 'Not a neighbor yet?', link: 'Create an account' },
}

function Panel({ font, w }) {
  return (
    <div className="popt-fpanel">
      <DrawnFrame tail={146} tailSize={0.6} />
      <div className="account-panel-form">
        <p
          className="account-panel-title"
          style={{
            fontFamily: `'${font.family}', serif`,
            fontSize: font.size,
            fontWeight: font.weight ?? 400,
            fontVariationSettings: font.opsz ? `'opsz' ${font.opsz}` : 'normal',
          }}
        >
          {w.title}
        </p>
        <span className="account-field-label">{w.email}</span>
        <span className="account-panel-field">
          <input className="account-input" placeholder={w.placeholder} />
          <DrawnFrame seed={1} wobble={0.5} />
        </span>
        <button type="button" className="account-panel-button">
          <DrawnFrame fill seed={2} wobble={0.5} />
          <span>{w.button}</span>
        </button>
        <p className="account-panel-small">
          {w.small} <span className="account-textlink">{w.link}</span>
        </p>
      </div>
    </div>
  )
}

export default function PanelOptionsPage() {
  const { lang } = useParams()
  const w = WORDS[lang] ?? WORDS.en
  useEffect(() => {
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: LINK })
    document.head.appendChild(link)
    return () => link.remove()
  }, [])
  return (
    <div className="popt-fonts">
      {Object.entries(FONTS).map(([letter, font]) => (
        <section key={letter} className="popt-fopt">
          <div className="popt-fhead">
            <span className="popt-hletter">{letter}</span>
            <span className="popt-fname">{font.note}</span>
          </div>
          <Panel font={font} w={w} />
        </section>
      ))}
    </div>
  )
}
