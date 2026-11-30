import { useEffect, useState } from 'react'
import icon from './themeIcons'
import './ThemeToggle.css'

// The light / dark switch in the header: a drawn circle half inked in
// (assets/icons/make-icons.py, into themeIcons.js). A click turns it half a
// turn, the inked half changing sides, and the page crossfades into the
// other theme (index.css has the colours).
//
// The theme is `data-theme` on <html>, set before the page draws by the
// script in index.html: the reader's choice (localStorage `theme`), else
// their system's. Until they choose, the page follows the system as it
// changes.

const STORAGE_KEY = 'theme'
const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)')

const current = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'

const stored = () => {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function apply(theme, animate) {
  const set = () => { document.documentElement.dataset.theme = theme }
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (animate && !still && document.startViewTransition) document.startViewTransition(set)
  else set()
}

export default function ThemeToggle({ t, className = '' }) {
  const [theme, setTheme] = useState(current)

  // Following the system while the reader hasn't chosen; and keeping the
  // header's two switches (one per layout) in step.
  useEffect(() => {
    const media = systemDark()
    const onSystem = () => {
      if (stored()) return
      apply(media.matches ? 'dark' : 'light', false)
    }
    const observer = new MutationObserver(() => setTheme(current()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    media.addEventListener('change', onSystem)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', onSystem)
    }
  }, [])

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Private browsing: the choice lasts for the page only.
    }
    apply(next, true)
  }

  const dark = theme === 'dark'
  return (
    <button
      type="button"
      className={`theme-toggle${dark ? ' theme-toggle--dark' : ''} ${className}`}
      aria-label={dark ? t.lightMode : t.darkMode}
      aria-pressed={dark}
      onClick={toggle}
    >
      <svg width={icon.width} height={icon.height} viewBox={icon.viewBox} fill="none" aria-hidden="true">
        <path d={icon.fill} fill="currentColor" />
        <path
          d={icon.d}
          stroke="currentColor"
          strokeWidth={icon.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}
