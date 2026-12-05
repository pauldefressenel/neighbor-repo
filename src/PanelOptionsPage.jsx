import { useParams } from 'react-router-dom'
import DrawnFrame from './DrawnFrame'
import './AccountDrawer.css'
import './AccountPanel.css'
import './PanelOptionsPage.css'

// TEMPORARY: what the account panel's code field shows before the code is
// typed, /:lang/panel-options. Each letter is the field at its real size,
// empty and then with three digits typed: six slots, each holding a small
// hand-drawn symbol until its digit comes. Delete this file, its CSS and its
// route once one is chosen (and only when asked).

// A small wobble, the same for a given slot, so each symbol is drawn a
// little differently, as by hand.
const jitter = (slot, k) => Math.sin(slot * 12.9898 + k * 78.233) * 0.9

// Each symbol is drawn in a 16×16 box, centred on 8,8.
const SYMBOLS = {
  dot: (s) => {
    const r = 1.8 + jitter(s, 1) * 0.3
    return <circle cx={8 + jitter(s, 2) * 0.4} cy={8.5 + jitter(s, 3) * 0.4} r={r} fill="currentColor" stroke="none" />
  },
  dash: (s) => (
    <path d={`M${3 + jitter(s, 1)} ${8.6 + jitter(s, 2) * 0.6} Q8 ${7.6 + jitter(s, 3) * 0.8} ${13 + jitter(s, 4)} ${8.2 + jitter(s, 5) * 0.6}`} />
  ),
  circle: (s) => (
    <path
      d={`M${8 + jitter(s, 1) * 0.5} ${4.2 + jitter(s, 2) * 0.4} C${12.6 + jitter(s, 3) * 0.5} ${4.2} ${12.8} ${12.2 + jitter(s, 4) * 0.4} ${8.2} ${12.1} C${3.6} ${12} ${3.4 + jitter(s, 5) * 0.5} ${4.6} ${8.6 + jitter(s, 6) * 0.6} ${4.6 + jitter(s, 7) * 0.5}`}
    />
  ),
  asterisk: (s) => {
    const arms = [0, 60, 120].map((a, i) => {
      const t = ((a + jitter(s, i) * 8) * Math.PI) / 180
      const l = 4.2 + jitter(s, i + 3) * 0.4
      return `M${8 - Math.cos(t) * l} ${8 - Math.sin(t) * l} L${8 + Math.cos(t) * l} ${8 + Math.sin(t) * l}`
    })
    return <path d={arms.join(' ')} />
  },
  cross: (s) => (
    <path
      d={`M${4.6 + jitter(s, 1) * 0.5} ${4.8 + jitter(s, 2) * 0.5} Q8 ${8.4} ${11.4 + jitter(s, 3) * 0.5} ${11.4} M${11.2 + jitter(s, 4) * 0.5} ${4.6} Q${8.2} ${7.6} ${4.8 + jitter(s, 5) * 0.5} ${11.6 + jitter(s, 6) * 0.4}`}
    />
  ),
  wave: (s) => (
    <path d={`M${2.8 + jitter(s, 1) * 0.5} ${8.8} C${5} ${5.6 + jitter(s, 2)} ${7} ${5.8} ${8} ${8.2} S${11} ${11 + jitter(s, 3)} ${13.2 + jitter(s, 4) * 0.5} ${7.6}`} />
  ),
}

const OPTIONS = {
  A: { note: 'Six drawn dots', symbol: 'dot' },
  B: { note: 'Six short drawn strokes', symbol: 'dash' },
  C: { note: 'Six small drawn circles', symbol: 'circle' },
  D: { note: 'Six drawn asterisks', symbol: 'asterisk' },
  E: { note: 'Six small drawn crosses', symbol: 'cross' },
  F: { note: 'Six small drawn waves', symbol: 'wave' },
}

const WORDS = {
  fr: { label: 'Code reçu par e-mail', empty: 'Vide', typed: 'En cours' },
  en: { label: 'Code sent by e-mail', empty: 'Empty', typed: 'Typing' },
}

function Slots({ symbol, value }) {
  return (
    <span className="account-panel-field popt-slots">
      {Array.from({ length: 6 }, (_, i) => (
        <span key={i} className="popt-slot">
          {value[i] ?? (
            <svg className="popt-symbol" viewBox="0 0 16 16" width="20" height="20">
              {SYMBOLS[symbol](i)}
            </svg>
          )}
        </span>
      ))}
      <DrawnFrame seed={3} wobble={0.5} />
    </span>
  )
}

export default function PanelOptionsPage() {
  const { lang } = useParams()
  const w = WORDS[lang] ?? WORDS.en
  return (
    <div className="popt-fonts">
      {Object.entries(OPTIONS).map(([letter, option]) => (
        <section key={letter}>
          <div className="popt-fhead">
            <span className="popt-hletter">{letter}</span>
            <span className="popt-fname">{option.note}</span>
          </div>
          <div className="popt-fpanel popt-code">
            {[['', w.empty], ['482', w.typed]].map(([value, state]) => (
              <div key={state} className="popt-state">
                <span className="popt-statename">{state}</span>
                <span className="account-field-label">{w.label}</span>
                <Slots symbol={option.symbol} value={value} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
