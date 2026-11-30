// Five: five paintings per painter. A rubrique of the website only, not
// from Sanity: its painters and their paintings are written here, in French
// and English (the six sentences on each painter are the author's). The
// paintings are in public/five/ (2000px wide) and public/five/small/ (1000px,
// shown while the large one arrives); they come from Wikimedia Commons and
// are in the public domain.
//
// The rubrique's page (FivePage.jsx) is a row of the painters, set as
// Portraits' is but without the arrows or the pixel figures (their pictures
// are not settled); a painter's page (FivePainterPage.jsx) shows the five.
//
// To add a painter: their five images in public/five/ and a 1000px copy in
// public/five/small/ (sips -s formatOptions 74 -Z 1000 public/five/NAME.jpg
// --out public/five/small/NAME.jpg), then an entry here: `ratio` is the
// image's width ÷ height, `cm` the canvas's [height, width].
//
// `excerpt` (on the card) is one of the six sentences of `bio`. `author` and
// `publishedAt` are the card's byline and date, as an article's: placeholders
// for now (invented names, the day they were added).

const OIL = { fr: 'Huile sur toile', en: 'Oil on canvas' }

export const PAINTERS = [
  {
    id: 'van-gogh',
    name: { fr: 'Vincent van Gogh', en: 'Vincent van Gogh' },
    dates: '1853 – 1890',
    author: 'Clémence Fabre',
    publishedAt: '2026-11-30',
    born: 'Zundert, 1853',
    died: 'Auvers-sur-Oise, 1890',
    excerpt: {
      fr: 'Marchand d’art, instituteur, prédicateur, il ne se met à peindre qu’à vingt-sept ans.',
      en: 'Art dealer, teacher, preacher: he only took up painting at twenty-seven.',
    },
    bio: {
      fr: 'Fils de pasteur, Vincent van Gogh naît en 1853 aux Pays-Bas. Marchand d’art, instituteur, prédicateur, il ne se met à peindre qu’à vingt-sept ans. À Paris, les impressionnistes et les estampes japonaises éclaircissent sa palette. À Arles, en 1888, il accueille Gauguin, puis se mutile l’oreille. Il peint près de neuf cents tableaux en dix ans. Il meurt à Auvers-sur-Oise en 1890, à trente-sept ans, sans avoir presque rien vendu.',
      en: 'The son of a pastor, Vincent van Gogh was born in 1853 in the Netherlands. Art dealer, teacher, preacher: he only took up painting at twenty-seven. In Paris, the Impressionists and Japanese prints brightened his palette. In Arles, in 1888, he took in Gauguin, then cut off his own ear. He painted nearly nine hundred pictures in ten years. He died at Auvers-sur-Oise in 1890, at thirty-seven, having sold almost nothing.',
    },
    paintings: [
      { file: 'nuit-etoilee', title: { fr: 'La Nuit étoilée', en: 'The Starry Night' }, year: 1889, ratio: 1.263, cm: [73.7, 92.1], medium: OIL, place: { fr: 'Museum of Modern Art, New York', en: 'Museum of Modern Art, New York' } },
      { file: 'tournesols', title: { fr: 'Les Tournesols', en: 'Sunflowers' }, year: 1888, ratio: 0.792, cm: [92.1, 73], medium: OIL, place: { fr: 'National Gallery, Londres', en: 'National Gallery, London' } },
      { file: 'chambre-arles', title: { fr: 'La Chambre à Arles', en: 'The Bedroom' }, year: 1888, ratio: 1.26, cm: [72.4, 91.3], medium: OIL, place: { fr: 'Van Gogh Museum, Amsterdam', en: 'Van Gogh Museum, Amsterdam' } },
      { file: 'terrasse-cafe', title: { fr: 'Terrasse du café le soir', en: 'Café Terrace at Night' }, year: 1888, ratio: 0.797, cm: [80.7, 65.3], medium: OIL, place: { fr: 'Musée Kröller-Müller, Otterlo', en: 'Kröller-Müller Museum, Otterlo' } },
      { file: 'champ-de-ble-corbeaux', title: { fr: 'Champ de blé aux corbeaux', en: 'Wheatfield with Crows' }, year: 1890, ratio: 2.103, cm: [50.5, 103], medium: OIL, place: { fr: 'Van Gogh Museum, Amsterdam', en: 'Van Gogh Museum, Amsterdam' } },
    ],
  },
  {
    id: 'caravage',
    name: { fr: 'Le Caravage', en: 'Caravaggio' },
    dates: '1571 – 1610',
    author: 'Hugo Lefèvre',
    publishedAt: '2026-11-30',
    born: 'Milan, 1571',
    died: 'Porto Ercole, 1610',
    excerpt: {
      fr: 'Ses saints ont des visages de la rue, taillés dans l’ombre par une lumière violente.',
      en: 'His saints have faces from the street, carved out of the dark by a violent light.',
    },
    bio: {
      fr: 'Michelangelo Merisi naît en 1571 à Milan et prend le nom du bourg de son enfance, Caravaggio. Il arrive à Rome vers 1592 et y peint des natures mortes et des jeunes gens. En 1600, les toiles de Saint-Louis-des-Français le rendent célèbre. Ses saints ont des visages de la rue, taillés dans l’ombre par une lumière violente. En 1606, il tue un homme et fuit Rome, condamné à mort. Il meurt en 1610 à Porto Ercole, à trente-huit ans, en attendant sa grâce.',
      en: 'Michelangelo Merisi was born in Milan in 1571 and took the name of the town of his childhood, Caravaggio. He came to Rome around 1592 and painted still lifes and young men there. In 1600, the canvases of San Luigi dei Francesi made him famous. His saints have faces from the street, carved out of the dark by a violent light. In 1606 he killed a man and fled Rome, sentenced to death. He died in 1610 at Porto Ercole, at thirty-eight, waiting for his pardon.',
    },
    paintings: [
      { file: 'vocation-saint-matthieu', title: { fr: 'La Vocation de saint Matthieu', en: 'The Calling of Saint Matthew' }, year: 1600, ratio: 0.973, cm: [322, 340], medium: OIL, place: { fr: 'Saint-Louis-des-Français, Rome', en: 'San Luigi dei Francesi, Rome' } },
      { file: 'judith-holopherne', title: { fr: 'Judith décapitant Holopherne', en: 'Judith Beheading Holofernes' }, year: 1599, ratio: 1.355, cm: [145, 195], medium: OIL, place: { fr: 'Palais Barberini, Rome', en: 'Palazzo Barberini, Rome' } },
      { file: 'souper-emmaus', title: { fr: 'Le Souper à Emmaüs', en: 'Supper at Emmaus' }, year: 1601, ratio: 1.407, cm: [141, 196.2], medium: OIL, place: { fr: 'National Gallery, Londres', en: 'National Gallery, London' } },
      { file: 'bacchus', title: { fr: 'Bacchus', en: 'Bacchus' }, year: 1596, ratio: 0.877, cm: [95, 85], medium: OIL, place: { fr: 'Galerie des Offices, Florence', en: 'Uffizi Gallery, Florence' } },
      { file: 'diseuse-bonne-aventure', title: { fr: 'La Diseuse de bonne aventure', en: 'The Fortune Teller' }, year: 1595, ratio: 1.324, cm: [99, 131], medium: OIL, place: { fr: 'Musée du Louvre, Paris', en: 'Louvre, Paris' } },
    ],
  },
]

export const findPainter = (id) => PAINTERS.find((p) => p.id === id)

// A painting's two files.
export const paintingSrc = (p) => `/five/${p.file}.jpg`
export const paintingSmall = (p) => `/five/small/${p.file}.jpg`

// A canvas's size in the language's figures: 73,7 in French, 73.7 in English.
export const cm = (n, lang) => (lang === 'fr' ? String(n).replace('.', ',') : String(n))
