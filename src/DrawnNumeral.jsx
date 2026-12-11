import './DrawnNumeral.css'

// A Roman numeral of I's (I, II, III) drawn with a pen: tall, narrow stems,
// a little bowed, joined by a serif at the top and the foot, boiling as the
// Games page's doodles do (three nudged drawings shown in turn), in the
// text's colour. `height` is its height in pixels; it is as wide as its
// stems need; `still` keeps it to its first drawing, `apart` gives each
// stem its own serifs rather than one bar across them all. Used by the Games page and, to try, the Manifesto.
const FRAMES = 3

function jitter(d, seed) {
  let h = seed * 9301 + 49297
  const rand = () => {
    h = (h * 9301 + 49297) % 233280
    return h / 233280
  }
  return d.replace(/-?\d+(\.\d+)?/g, (n) => (Number(n) + (rand() - 0.5) * 1.6).toFixed(2))
}

export default function DrawnNumeral({ n, height = 102, className = '', still = false, apart = false }) {
  const count = Math.max(1, n.replace(/[^I]/g, '').length)
  // With their own serifs the stems sit closer to the box's edges.
  const edge = apart ? 7 : 12
  const stems = Array.from({ length: count }, (_, k) => edge + k * 20)
  const w = stems[stems.length - 1] + edge
  const lines = stems.map((x) => `M${x} 9 C${x - 0.8} 40 ${x + 0.9} 78 ${x + 0.2} 111`)
  if (apart)
    // Each stem its own short serifs, not joined to the next.
    stems.forEach((x) => lines.push(`M${x - 5} 9 C${x - 2} 8.4 ${x + 2} 9.4 ${x + 5} 8.7`, `M${x - 5} 111.4 C${x - 2} 112 ${x + 2} 110.9 ${x + 5} 111.5`))
  else lines.push(`M3 9 C${w * 0.35} 7.8 ${w * 0.7} 9.6 ${w - 3} 8.4`, `M3 111.4 C${w * 0.4} 112.4 ${w * 0.7} 110.6 ${w - 3} 111.6`)
  const d = lines.join(' ')
  return (
    <span className={`drawn-numeral${still ? ' drawn-numeral--still' : ''} ${className}`} style={{ width: (w * 0.85 * height) / 102, height }} aria-hidden="true">
      {Array.from({ length: FRAMES }, (_, f) => (
        <svg key={f} className="drawn-numeral-frame" style={{ '--f': f }} viewBox={`0 0 ${w} 120`} fill="none" preserveAspectRatio="none">
          <path d={f === 0 ? d : jitter(d, 70 + f * 11)} stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      ))}
    </span>
  )
}
