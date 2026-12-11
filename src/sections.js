import { RUBRIQUES as SHARED } from '../shared/sections.js'

// The site's three rubriques, from the list the app and the Studio share
// (shared/sections.js). `value` is the URL segment, English in both
// languages; labels are in i18n.js.
export const RUBRIQUES = SHARED.map((r) => ({ value: r.slug.en, sanity: r.sanity }))

export const findRubrique = (value) => RUBRIQUES.find((r) => r.value === value)

// The rubrique an article is listed under, from its Sanity `section`.
export const rubriqueOf = (section) =>
  RUBRIQUES.find((r) => r.sanity.includes(section))?.value ?? section

// The Neighborhood (the app's Voisinage: a sign-up mock-up) and About. While
// these are false they are left out of the nav, the footer and the sitemap,
// and their URLs go to the homepage. Both are closed for now (2026-10-13).
export const NEIGHBORHOOD_OPEN = false
export const ABOUT_OPEN = false

// Work in progress, kept off the public site until it is finished: set to
// true to work on it (in development, or to put it out).
// THEME_OPEN: the light / dark switch in the header (ThemeToggle.jsx). Off,
// there is no switch and the site is always light, whatever the reader's
// system or an earlier choice says (index.html reads this through the
// `flags` plugin in vite.config.js).
// FIVE_OPEN: Five (FivePage.jsx, FivePainterPage.jsx). Off, it is left out
// of the nav and the sitemap, and its URLs go to the homepage.
// ACCOUNTS_OPEN: readers' accounts (account.jsx, AccountDrawer.jsx): the
// account link left of the language and the panel it opens. Off, there is
// no link and Supabase isn't asked for a session. Before it goes out,
// PrivacyPage.jsx must say what accounts keep.
// GAMES_OPEN: Games (GamesPage.jsx), on /:lang/games. Off, it is
// left out of the nav, the footer's Games goes nowhere, and its URL goes to
// the homepage.
export const THEME_OPEN = false
export const GAMES_OPEN = false
export const FIVE_OPEN = false
export const ACCOUNTS_OPEN = false
// AVATARS_OPEN: neighbours' portraits drawn from a selfie (the portrait
// step after the profile, the card's portrait in the account panel; the
// draw-avatar function). Off, accounts go without them: the panel shows the
// first name and since when (A on /:lang/no-avatar-options). The code stays.
export const AVATARS_OPEN = false

// The website's old section URLs, before the rubriques. vercel.json redirects
// them in production; Layout does the same in development.
export const LEGACY_SECTIONS = {
  'fiction-poetry': 'prose-poetry',
  'literature-review': 'essays-critiques',
  'the-arts': 'essays-critiques',
  // Essays & Critiques was Essays & Criticism until 2026-10-13.
  'essays-criticism': 'essays-critiques',
}
