import { useLayoutEffect, useRef, useState } from 'react'
import './DrawnFrame.css'

// A frame drawn by hand around its parent (which must be positioned): each
// side bowed a little, as the icons' lines are (assets/icons/make-icons.py),
// in place of a ruled border. `style` 'closed' joins the four sides;
// 'crossed' lets each run a little past the corners, as a quick pen sketch
// does. `tail`, if given, opens the top side for a speech bubble's tail
// pointing up, its tip `tail` px from the frame's right edge, as the
// language switch's bubbles have; `tailSize` scales it. 'line' draws the
// bottom side alone. `fill` fills a closed frame with its colour. `seed`
// turns the bows round, so frames side by side aren't drawn alike; `wobble`
// scales them (a small box wants less).
const BASE_BOWS = [0.9, -1.2, 1.1, -0.8] // px each side bows out (+) or in (-)
const OVERSHOOT = 5

export default function DrawnFrame({ variant = 'closed', tail = null, tailSize = 1, fill = false, seed = 0, wobble = 1, className = '' }) {
  const ref = useRef(null)
  const [size, setSize] = useState(null)

  useLayoutEffect(() => {
    const el = ref.current?.parentElement
    if (!el) return
    const observer = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  let d = ''
  if (size) {
    const { w, h } = size
    const BOWS = [0, 1, 2, 3].map((i) => BASE_BOWS[(i + seed) % 4] * (seed % 2 ? -1 : 1) * wobble)
    // The stroke sits on the box's edge, a pixel in, so it isn't clipped.
    const x0 = 1, y0 = 1, x1 = w - 1, y1 = h - 1
    const bow = (a, b, k) => {
      // A quadratic curve from a to b, its middle pushed sideways by k.
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len
      return `Q ${mx + nx * k * 2} ${my + ny * k * 2} ${b[0]} ${b[1]}`
    }
    if (variant === 'line') {
      d = `M ${x0} ${y1} ${bow([x0, y1], [x1, y1], BOWS[2])}`
    } else if (variant === 'crossed') {
      const o = OVERSHOOT
      const sides = [
        [[x0 - o, y0 + 0.6], [x1 + o * 0.6, y0 - 0.4]],
        [[x1 + 0.4, y0 - o], [x1 - 0.5, y1 + o * 0.8]],
        [[x1 + o * 0.7, y1 + 0.5], [x0 - o * 0.5, y1 - 0.3]],
        [[x0 - 0.3, y1 + o * 0.6], [x0 + 0.5, y0 - o]],
      ]
      d = sides.map(([a, b], i) => `M ${a[0]} ${a[1]} ${bow(a, b, BOWS[i])}`).join(' ')
    } else {
      const top = tail === null
        ? `${bow([x0, y0], [x1, y0], BOWS[0])}`
        : (() => {
            // The top side, broken for the tail: up to its tip and back down.
            const tip = [x1 - tail, y0 - 14 * tailSize]
            const a = [x1 - tail - 16 * tailSize, y0]
            const b = [x1 - tail + 2 * tailSize, y0]
            return `${bow([x0, y0], a, BOWS[0] * 0.6)} L ${tip[0]} ${tip[1]} L ${b[0]} ${b[1]} ${bow(b, [x1, y0], 0.3)}`
          })()
      d = `M ${x0} ${y0} ${top} ${bow([x1, y0], [x1, y1], BOWS[1])} ${bow([x1, y1], [x0, y1], BOWS[2])} ${bow([x0, y1], [x0, y0], BOWS[3])}`
    }
  }

  return (
    <svg ref={ref} className={`drawn-frame ${className}`} aria-hidden="true">
      {d && (
        <path
          d={d}
          fill={fill ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}
