// The Manifesto page's text (ManifestoPage.jsx), per language: written here
// rather than in Sanity, so it is the website's own (the app's A Propos
// reads the Studio's Manifeste document instead). Numbered sections, one
// string per paragraph; each section's number opens it as a drop cap. The
// title is shown on the left with `byline` in red over it and `date` under it. On wide screens the sections
// stand in two columns; `column: 2` starts the second. `intro` says where the text comes from, under
// it (above it was tried): `before`, the work's title (`work`, in italics), then `after`.
// `quoted` puts each section between guillemets, as the quotation it is
// (`quotes` gives other marks: English curly quotes, with no space inside).
// A section's `balance` evens out the lines of its opening paragraph on
// wide screens (III's two lines beside its number).
// (The French is from « Le Roman », Maupassant's preface to Pierre et Jean, 1887.)
export default {
  fr: {
    title: 'Manifeste',
    byline: 'Éditorial',
    date: '2026-12-01',
    quoted: true,
    intro: {
      before: 'D’après «\u00a0Le Roman\u00a0», préface de ',
      work: 'Pierre et Jean',
      after: ', de Guy de Maupassant (1887). Extraits choisis et réagencés par l’équipe de rédaction de The Neighbor.',
    },
    sections: [
      {
        number: 'I.',
        paragraphs: [
          'Il faut être, en effet, bien fou, bien audacieux, bien outrecuidant ou bien sot, pour écrire encore aujourd’hui ! Après tant de maîtres aux natures si variées, au génie si multiple, que reste-t-il à faire qui n’ait été fait, que reste-t-il à dire qui n’ait été dit ? Qui peut se vanter, parmi nous, d’avoir écrit une page, une phrase qui ne se trouve déjà, à peu près pareille, quelque part.',
        ],
      },
      {
        number: 'II.',
        paragraphs: [
          'Il s’agit de regarder tout ce qu’on veut exprimer assez longtemps et avec assez d’attention pour en découvrir un aspect qui n’ait été vu et dit par personne. Il y a, dans tout, de l’inexploré, parce que nous sommes habitués à ne nous servir de nos yeux qu’avec le souvenir de ce qu’on a pensé avant nous sur ce que nous contemplons. La moindre chose contient un peu d’inconnu. Trouvons-le. Pour décrire un feu qui flambe et un arbre dans une plaine, demeurons en face de ce feu et de cet arbre jusqu’à ce qu’ils ne ressemblent plus, pour nous, à aucun autre arbre et à aucun autre feu.',
        ],
      },
      {
        number: 'III.',
        column: 2,
        balance: true,
        paragraphs: [
          'En somme, le public est composé de groupes nombreux qui nous crient :',
          '— Consolez-moi.',
          '— Amusez-moi.',
          '— Attristez-moi.',
          '— Attendrissez-moi.',
          '— Faites-moi rêver.',
          '— Faites-moi rire.',
          '— Faites-moi frémir.',
          '— Faites-moi pleurer.',
          '— Faites-moi penser.',
          'Seuls, quelques esprits d’élite demandent à l’artiste :',
          '— Faites-moi quelque chose de beau, dans la forme qui vous conviendra le mieux, suivant votre tempérament.',
        ],
      },
    ],
  },
  // Clara Bell's translation (1902, public domain), adapted to follow the
  // French: I's four adjectives, III's nine cries (she had eight), and its
  // last line closer to Maupassant's.
  en: {
    title: 'Manifesto',
    byline: 'Editorial',
    date: '2026-12-01',
    quoted: true,
    quotes: ['“', '”'],
    intro: {
      before: 'From “The Novel”, the preface to ',
      work: 'Pierre and Jean',
      after: ', by Guy de Maupassant (1887). Extracts chosen and rearranged by the editorial team of The Neighbor.',
    },
    sections: [
      {
        number: 'I.',
        paragraphs: [
          'And, indeed, a man must be very mad, very daring, very presumptuous or very foolish to write at all nowadays! After so many masters of the craft, of such various natures and such multifarious genius, what remains to be done that has not been done, or what to say that has not been said? Which of us all can boast of having written a page, a phrase, which is not to be found, or something very like it, somewhere already.',
        ],
      },
      {
        number: 'II.',
        paragraphs: [
          'Everything you want to express must be considered so long, and so attentively, as to enable you to find some aspect of it which no one has yet seen and expressed. There is an unexplored side to everything, because we are wont never to use our eyes but with the memory of what others before us have thought of the things we see. The smallest thing has something unknown in it. Let us find it. To describe a blazing fire, a tree in a plain, let us stand face to face with that fire or that tree, till to us they are wholly unlike any other fire or tree.',
        ],
      },
      {
        number: 'III.',
        column: 2,
        balance: true,
        paragraphs: [
          'The public as a whole is composed of various groups, whose cry to us is:',
          '— Comfort me.',
          '— Amuse me.',
          '— Sadden me.',
          '— Touch me.',
          '— Make me dream.',
          '— Make me laugh.',
          '— Make me shudder.',
          '— Make me weep.',
          '— Make me think.',
          'And only a few chosen spirits say to the artist:',
          '— Give me something beautiful, in whatever form may suit you best, according to your own temperament.',
        ],
      },
    ],
  },
}
