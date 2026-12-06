import { useState } from 'react'
import { useParams } from 'react-router-dom'
import DrawnFrame from './DrawnFrame'
import './AccountPanel.css'
import './NewsletterOptionsPage.css'

// TEMPORARY: how the newsletter's box on the profile step shows it is
// chosen, /:lang/newsletter-options. Each letter is shown unticked, then
// ticked; a click toggles it. Delete this file, its CSS and its route once
// one is chosen (and only when asked).
const WORDS = {
  fr: { letter: 'Recevoir la lettre du Neighbor', note: 'Les nouveaux textes et les nouvelles du journal.', yes: 'Oui', no: 'Non' },
  en: { letter: 'Get The Neighbor’s newsletter', note: 'New pieces and news from the paper.', yes: 'Yes', no: 'No' },
}

const WOBBLE = 0.5

// A tick drawn in one stroke, a little past the box, as by pen.
function Tick() {
  return (
    <svg className="nlo-mark nlo-mark--tick" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.2 12.6 C5.6 13.8 7 15.4 8.4 17.6 C8.6 17.9 8.9 17.9 9.1 17.6 C11.8 12.4 15.4 7.4 20.6 2.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Two strokes crossing, inside the box.
function Cross() {
  return (
    <svg className="nlo-mark" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M4.3 4.1 C7.4 7.3 10.6 10.6 13.9 14.1 M13.6 3.9 C10.4 7.4 7.3 10.6 4.1 13.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

// A small inked dot, slightly uneven.
function Dot() {
  return (
    <svg className="nlo-mark" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M9.2 5.2 C11.5 5.1 12.9 6.9 12.8 9.1 C12.7 11.4 11.1 12.9 8.9 12.8 C6.7 12.7 5.2 11.2 5.3 8.9 C5.4 6.8 7 5.3 9.2 5.2 Z" fill="currentColor" />
    </svg>
  )
}

function Box({ letter, on }) {
  switch (letter) {
    case 'A':
      return (
        <span className="account-box">
          <DrawnFrame fill={on} seed={3} wobble={WOBBLE} />
          {on && <span className="account-tick">✓</span>}
        </span>
      )
    case 'B':
      return (
        <span className="account-box nlo-box">
          <DrawnFrame seed={3} wobble={WOBBLE} />
          {on && <Tick />}
        </span>
      )
    case 'C':
      return (
        <span className="account-box nlo-box">
          <DrawnFrame seed={3} wobble={WOBBLE} />
          {on && <Cross />}
        </span>
      )
    case 'D':
      return (
        <span className="account-box nlo-box">
          <DrawnFrame seed={3} wobble={WOBBLE} />
          {on && <Dot />}
        </span>
      )
    case 'E':
      return (
        <span className="account-box">
          <DrawnFrame fill={on} seed={3} wobble={WOBBLE} />
        </span>
      )
    default:
      return null
  }
}

function Option({ letter, w, start }) {
  const [on, setOn] = useState(start)
  if (letter === 'F')
    return (
      <div className="nlo-line">
        <span>
          <span className="account-check-title">{w.letter}</span>
          <span className="account-check-note">{w.note}</span>
        </span>
        <span className="account-choice">
          {[
            [true, w.yes],
            [false, w.no],
          ].map(([v, label], i) => (
            <span key={label} className="account-choice-item">
              {i > 0 && <span className="account-choice-slash">/</span>}
              <button type="button" className={`section-link${on === v ? ' section-link--active' : ''}`} onClick={() => setOn(v)}>
                {label}
              </button>
            </span>
          ))}
        </span>
      </div>
    )
  return (
    <button type="button" className="account-check" role="checkbox" aria-checked={on} onClick={() => setOn(!on)}>
      <Box letter={letter} on={on} />
      <span>
        <span className={`account-check-title${letter === 'G' ? '' : ''}`}>{w.letter}</span>
        <span className="account-check-note">{w.note}</span>
      </span>
    </button>
  )
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

export default function NewsletterOptionsPage() {
  const { lang } = useParams()
  const w = WORDS[lang] ?? WORDS.en
  return (
    <div className="nlo">
      {LETTERS.map((letter) => (
        <section key={letter} className="nlo-option">
          <span className="nlo-letter">{letter}</span>
          <div className="nlo-pair">
            <div className="nlo-card"><Option letter={letter} w={w} start={false} /></div>
            <div className="nlo-card"><Option letter={letter} w={w} start={true} /></div>
          </div>
        </section>
      ))}
    </div>
  )
}
