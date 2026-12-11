import { i18n as shared } from '../shared/i18n.js'
import { RUBRIQUES } from '../shared/sections.js'
import { FIVE_OPEN } from './sections.js'

// The strings shared with the app (shared/i18n.js), plus the site's own.
// `sections` is the nav: the three rubriques (shared/sections.js). The
// Neighborhood is drawn by the site rather than sourced from Sanity, and joins
// the nav only once NEIGHBORHOOD_OPEN (sections.js) is true.
// Five (five.js, FivePage.jsx) follows them once FIVE_OPEN (sections.js) is
// true: the website's own, not from Sanity, so not in shared/sections.js
// (nor in the app or the Studio).
// Five's name: its page title and its place in the nav.
const fiveName = { en: 'Five Paintings', fr: 'Cinq toiles' }

const nav = (lang) => [
  ...RUBRIQUES.map((r) => ({ label: r.label[lang], value: r.slug.en })),
  ...(FIVE_OPEN ? [{ label: fiveName[lang], value: 'five' }] : []),
]

export const i18n = {
  en: {
    ...shared.en,
    // The home page; the app's English, if it comes, keeps shared's Latest.
    latest: 'Top Stories',
    // The wide header's link left of A La Une (ManifestoPage.jsx).
    manifesto: 'Manifesto',
    sections: nav('en'),
    neighborhood: 'Neighbors',
    about: 'About',
    // The phone menu drops the article: "Neighborhood", not "The Neighborhood".
    menuNeighborhood: 'Neighborhood',
    // An article's back arrow, for screen readers.
    back: 'Back',
    // The light / dark switch (ThemeToggle.jsx), for screen readers: what
    // a click turns on.
    darkMode: 'Dark mode',
    // A sentence under a rubrique's title, keyed by its slug (SectionPage.jsx).
    intros: {
      portraits: 'Artists, friends and figures who stay with us, each with their story and a little drawn figure.',
      five: 'Five works to step into an artist\u2019s world, each one looked at closely and slowly, one at a time.',
      neighborhood: 'The Neighbor\u2019s readers, each drawn from their own photo, doing what they love.',
    },
    five: fiveName.en,
    // The red word over a Five card.
    fiveCategory: 'Painter',
    lightMode: 'Light mode',
    // The footer (Footer.jsx). Beckett's line is his own English, from
    // Endgame.
    footer: {
      write: 'A piece to send us? Write to',
      email: 'dear@theneighborr.com',
      games: 'Games',
      account: 'Account',
      privacy: 'Privacy',
      appStore: 'App Store',
      quote: '\u201cFinished, it\u2019s finished, nearly finished, it must be nearly finished.\u201d',
      source: 'Beckett, Endgame',
    },
  },
  fr: {
    ...shared.fr,
    manifesto: 'Manifeste',
    sections: nav('fr'),
    // Called Neighbors in French too.
    neighborhood: 'Neighbors',
    about: 'A Propos',
    menuNeighborhood: 'Voisinage',
    back: 'Retour',
    darkMode: 'Mode sombre',
    intros: {
      portraits: 'Des artistes, des amis et des figures qui nous accompagnent, chacun avec son histoire et son petit personnage dessiné.',
      five: 'Cinq œuvres pour entrer dans le monde d\u2019un artiste, regardées de près, une par une.',
      neighborhood: 'Les lecteurs du Neighbor, chacun dessiné d\u2019après sa photo, en train de faire ce qu\u2019il aime.',
    },
    five: fiveName.fr,
    fiveCategory: 'Peintre',
    lightMode: 'Mode clair',
    footer: {
      write: 'Un texte \u00e0 nous proposer\u00a0? \u00c9crivez-nous \u00e0',
      email: 'dear@theneighborr.com',
      games: 'Jeux',
      account: 'Compte',
      privacy: 'Confidentialit\u00e9',
      appStore: 'App Store',
      quote: '\u00ab\u202fFini, c\u2019est fini, \u00e7a va finir, \u00e7a va peut-\u00eatre finir.\u202f\u00bb',
      source: 'Beckett, Fin de partie',
    },
  },
}
