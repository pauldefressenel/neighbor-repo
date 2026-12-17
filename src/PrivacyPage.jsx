import { useParams } from 'react-router-dom'
import { ArticleHeading, ArticleText } from './ArticlePage'
import { ACCOUNTS_OPEN, AVATARS_OPEN } from './sections'

// The privacy policy, which the App Store listing links to
// (/fr/privacy, /en/privacy). Set like About, but its text is written here
// rather than in Sanity: it must say exactly what the site and the app do,
// so it changes with the code. Update it before anything starts collecting
// data, such as Voisinage's accounts (VOISINAGE_OPEN in mobile/src/sections.js).
// The website's reader accounts are described here already, shown only
// once ACCOUNTS_OPEN is true (src/sections.js): until then the page says
// what is true today.
const UPDATED = ACCOUNTS_OPEN
  ? { fr: '14 décembre 2026', en: 'December 14, 2026' }
  : { fr: '10 novembre 2026', en: 'November 10, 2026' }

// What the website's accounts keep (src/account.jsx, supabase/), in place
// of "What could change" once they are open. The portraits drawn from a
// selfie are said only while AVATARS_OPEN: until then nobody sends a photo,
// and nothing but comments shows a neighbour to others.
const ACCOUNTS = {
  fr: [
    ['Les comptes.', ' Sur le site, vous pouvez devenir voisin. Nous gardons alors votre adresse e-mail, votre mot de passe si vous en choisissez un (chiffré : nous ne le voyons jamais), votre prénom, votre nom, votre pays, si vous voulez recevoir la lettre et dans quelle langue, les deux motifs choisis pour votre compte et leur place, vos commentaires, et les vers et les phrases que vous ajoutez aux jeux. Ces données sont conservées chez Supabase, qui héberge nos comptes. Les codes de connexion vous sont envoyés par Brevo, qui voit donc votre adresse. Votre session est gardée dans votre navigateur, pas dans un cookie.'],
    AVATARS_OPEN
      ? ['Ce que les autres voient.', ' Votre prénom, votre pays, votre portrait et ce que vous y faites paraissent parmi les voisins ; vos commentaires paraissent sous les articles avec votre prénom et leur date, et vos vers et vos phrases dans les jeux avec votre prénom. Votre nom et votre adresse e-mail ne sont jamais montrés.']
      : ['Ce que les autres voient.', ' Vos commentaires paraissent sous les articles avec votre prénom et leur date, et vos vers et vos phrases dans les jeux avec votre prénom. Votre nom, votre pays et votre adresse e-mail ne sont jamais montrés.'],
    ...(AVATARS_OPEN
      ? [['Votre portrait.', ' Si vous en demandez un, la photo que vous choisissez est gardée à part, visible de vous seul, et envoyée à OpenAI, qui la dessine. OpenAI déclare ne pas se servir des images reçues par son API pour entraîner ses modèles. Le dessin ne paraît que si vous le gardez ; ceux que vous ne gardez pas ne sont montrés nulle part.']]
      : []),
    ['La lettre.', ' Nous vous l’envoyons seulement si vous l’avez demandée, et vous pouvez l’arrêter à tout moment depuis votre compte.'],
    ['Supprimer votre compte.', ' Depuis votre compte, « Supprimer mon compte » efface aussitôt votre compte, votre profil, vos commentaires et ce que vous avez écrit dans les jeux. Vous pouvez aussi nous écrire.'],
  ],
  en: [
    ['Accounts.', ' On the website, you can become a neighbor. We then keep your e-mail address, your password if you choose one (encrypted: we never see it), your first and last names, your country, whether you want the newsletter and in which language, the two motifs chosen for your account and where they lie, your comments, and the lines and sentences you add to the games. These are kept at Supabase, which hosts our accounts. Sign-in codes are sent to you by Brevo, which therefore sees your address. Your session is kept in your browser, not in a cookie.'],
    AVATARS_OPEN
      ? ['What others see.', ' Your first name, your country, your portrait and what you are doing in it appear among the neighbors; your comments appear under the articles with your first name and their date, and your lines and sentences in the games with your first name. Your last name and e-mail address are never shown.']
      : ['What others see.', ' Your comments appear under the articles with your first name and their date, and your lines and sentences in the games with your first name. Your last name, your country and your e-mail address are never shown.'],
    ...(AVATARS_OPEN
      ? [['Your portrait.', ' If you ask for one, the photo you choose is kept apart, visible to you alone, and sent to OpenAI, which draws it. OpenAI states that it does not use images sent through its API to train its models. The drawing appears only if you keep it; the ones you don’t keep are shown nowhere.']]
      : []),
    ['The newsletter.', ' We send it only if you asked for it, and you can stop it at any time from your account.'],
    ['Deleting your account.', ' From your account, “Delete my account” erases your account, your profile, your comments and what you wrote in the games at once. You can also write to us.'],
  ],
}

const TEXT = {
  fr: {
    title: 'Confidentialité',
    byline: `Mis à jour le ${UPDATED.fr}.`,
    paragraphs: [
      [null, `The Neighbor est un journal publié sur theneighborr.com et dans l’application iPhone The Neighbor. Cette page dit quelles données nous recueillons${ACCOUNTS_OPEN ? ', et pourquoi.' : ' : presque aucune.'}`],
      ['L’application.', ' Elle ne demande ni compte, ni nom, ni adresse e-mail. Elle ne contient ni publicité, ni mesure d’audience, ni traceur, et ne recueille aucune donnée personnelle. Pour afficher les textes, elle les télécharge depuis Sanity, le service qui héberge nos articles ; comme toute connexion à Internet, ces demandes transmettent l’adresse IP de l’appareil, que nous ne conservons pas.'],
      ['Le site.', ' Il n’utilise pas de publicité. Il compte ses visites avec Vercel Web Analytics, sans cookie ni donnée permettant de vous identifier : nous voyons seulement combien de pages sont lues, lesquelles, d’où viennent les lecteurs (pays, site précédent) et sur quel type d’appareil. Il dépose un seul cookie, « lang », qui retient la langue choisie. Il est hébergé par Vercel, et ses polices viennent de Google Fonts ; comme tout hébergeur, ces services voient l’adresse IP des visiteurs.'],
      ...(ACCOUNTS_OPEN
        ? ACCOUNTS.fr
        : [['Ce qui pourrait changer.', ' Si nous proposons un jour des comptes de lecteurs, cette page sera mise à jour avant, pour dire ce qui est recueilli et pourquoi.']]),
      ['Contact.', ' Écrivez à dear@theneighborr.com pour toute question sur vos données.'],
    ],
  },
  en: {
    title: 'Privacy',
    byline: `Updated ${UPDATED.en}.`,
    paragraphs: [
      [null, `The Neighbor is a paper published at theneighborr.com and in The Neighbor iPhone app. This page says what data we collect${ACCOUNTS_OPEN ? ', and why.' : ': almost none.'}`],
      ['The app.', ' It asks for no account, no name and no e-mail address. It has no advertising, no analytics and no trackers, and collects no personal data. To show the texts, it downloads them from Sanity, the service that hosts our articles; like any connection to the internet, these requests carry the device’s IP address, which we do not keep.'],
      ['The website.', ' It uses no advertising. It counts its visits with Vercel Web Analytics, without cookies or anything that identifies you: we see only how many pages are read, which ones, where readers come from (country, previous site) and on what kind of device. It sets a single cookie, “lang”, which remembers the language chosen. It is hosted by Vercel, and its fonts come from Google Fonts; like any host, these services see visitors’ IP addresses.'],
      ...(ACCOUNTS_OPEN
        ? ACCOUNTS.en
        : [['What could change.', ' If we ever offer reader accounts, this page will be updated first, to say what is collected and why.']]),
      ['Contact.', ' Write to dear@theneighborr.com with any question about your data.'],
    ],
  },
}

// Each paragraph as a Portable Text block, so ArticleText sets it exactly as
// an article's text: a lead-in in italics, then the rest.
const blocks = (paragraphs) =>
  paragraphs.map(([lead, rest], i) => ({
    _type: 'block',
    _key: `p${i}`,
    style: 'normal',
    markDefs: [],
    children: [
      ...(lead ? [{ _type: 'span', _key: `p${i}l`, text: lead, marks: ['em'] }] : []),
      { _type: 'span', _key: `p${i}r`, text: rest, marks: [] },
    ],
  }))

export default function PrivacyPage() {
  const { lang } = useParams()
  const t = TEXT[lang] ?? TEXT.en
  return (
    <main className="article-page article-page--about" lang={lang}>
      <ArticleHeading byline={t.byline} title={t.title} />
      <ArticleText body={blocks(t.paragraphs)} />
    </main>
  )
}
