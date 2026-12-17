// How each week's poem and story begin (GamePage.jsx): its title, a first verse or
// sentence, The Neighbor's, then two (three for the story) by made-up neighbours, so that one
// never arrives on an empty page. They are not in Supabase: the week picks
// one set here, in turn (the first set for the week of 14 December 2026),
// and the neighbours' real lines follow them.

export const OPENING_AUTHOR = 'The Neighbor'

const OPENINGS = {
  fr: {
    // From Lamartine's « Le Premier Regret » (Harmonies poétiques et
    // religieuses), three verses running on each week.
    vers: [
      [
        'Le lac de Némi',
        'Que son œil était pur et sa lèvre candide !',
        ['Claire', 'Que son œil inondait mon regard de clarté !'],
        ['Tom', 'Le beau lac de Némi, qu’aucun souffle ne ride,'],
      ],
      [
        'Avant elle',
        'Dans cette âme, avant elle, on voyait ses pensées,',
        ['Inès', 'Ses paupières jamais, sur ses beaux yeux baissées,'],
        ['Marc', 'Ne voilaient son regard d’innocence rempli ;'],
      ],
      [
        'Le jeune sourire',
        'Nul souci sur son front n’avait laissé son pli ;',
        ['Léa', 'Tout folâtrait en elle : et ce jeune sourire,'],
        ['Hugo', 'Qui plus tard sur la bouche avec tristesse expire,'],
      ],
      [
        'Le pas balancé',
        'Nulle ombre ne voilait ce ravissant visage,',
        ['Sofia', 'Ce rayon n’avait pas traversé de nuage !'],
        ['Jules', 'Son pas insouciant, indécis, balancé,'],
      ],
      [
        'La voix argentine',
        'Flottait comme un flot libre où le jour est bercé,',
        ['Nora', 'Ou courait pour courir ; et sa voix argentine,'],
        ['Omar', 'Écho limpide et pur de son âme enfantine,'],
      ],
      [
        'Les scènes passées',
        'Mais pourquoi m’entraîner vers ces scènes passées ?',
        ['Lise', 'Laissez le vent gémir et le flot murmurer ;'],
        ['Ben', 'Revenez, revenez, ô mes tristes pensées !'],
      ],
    ],
    // From Baudelaire's « Le Spleen de Paris » (Petits poèmes en prose,
    // 1869, as on Wikisource): a poem's first four sentences each week,
    // the poem's title for the story's.
    prose: [
      [
        'À une heure du matin',
        'Enfin ! seul !',
        ['Tom', 'On n’entend plus que le roulement de quelques fiacres attardés et éreintés.'],
        ['Inès', 'Pendant quelques heures, nous posséderons le silence, sinon le repos.'],
        ['Omar', 'Enfin ! la tyrannie de la face humaine a disparu, et je ne souffrirai plus que par moi-même.'],
      ],
      [
        'Les Fenêtres',
        'Celui qui regarde du dehors à travers une fenêtre ouverte, ne voit jamais autant de choses que celui qui regarde une fenêtre fermée.',
        ['Ana', 'Il n’est pas d’objet plus profond, plus mystérieux, plus fécond, plus ténébreux, plus éblouissant qu’une fenêtre éclairée d’une chandelle.'],
        ['Victor', 'Ce qu’on peut voir au soleil est toujours moins intéressant que ce qui se passe derrière une vitre.'],
        ['Nora', 'Dans ce trou noir ou lumineux vit la vie, rêve la vie, souffre la vie.'],
      ],
      [
        'Enivrez-vous',
        'Il faut être toujours ivre.',
        ['Paul', 'Tout est là : c’est l’unique question.'],
        ['Claire', 'Pour ne pas sentir l’horrible fardeau du Temps qui brise vos épaules et vous penche vers la terre, il faut vous enivrer sans trêve.'],
        ['Jules', 'Mais de quoi ?'],
      ],
      [
        'Le Confiteor de l’artiste',
        'Que les fins de journées d’automne sont pénétrantes !',
        ['Marc', 'Ah ! pénétrantes jusqu’à la douleur !'],
        ['Léa', 'car il est de certaines sensations délicieuses dont le vague n’exclut pas l’intensité ; et il n’est pas de pointe plus acérée que celle de l’Infini.'],
        ['Ben', 'Grand délice que celui de noyer son regard dans l’immensité du ciel et de la mer !'],
      ],
      [
        'Le Port',
        'Un port est un séjour charmant pour une âme fatiguée des luttes de la vie.',
        ['Hugo', 'L’ampleur du ciel, l’architecture mobile des nuages, les colorations changeantes de la mer, le scintillement des phares, sont un prisme merveilleusement propre à amuser les yeux sans jamais les lasser.'],
        ['Sofia', 'Les formes élancées des navires, au gréement compliqué, auxquels la houle imprime des oscillations harmonieuses, servent à entretenir dans l’âme le goût du rhythme et de la beauté.'],
        ['Lise', 'Et puis, surtout, il y a une sorte de plaisir mystérieux et aristocratique pour celui qui n’a plus ni curiosité ni ambition, à contempler, couché dans le belvédère ou accoudé sur le môle, tous ces mouvements de ceux qui partent et de ceux qui reviennent, de ceux qui ont encore la force de vouloir, le désir de voyager ou de s’enrichir.'],
      ],
    ],
  },
  en: {
    // The French openings, translated here: Lamartine's verses, then
    // Baudelaire's sentences, in the same order.
    vers: [
      [
        'Lake Nemi',
        'How pure her eye was, and how candid was her lip!',
        ['Claire', 'How her eye flooded all my gaze with clarity!'],
        ['Tom', 'The lovely lake of Nemi, which no breath can stir,'],
      ],
      [
        'Before Her',
        'In that soul, before her, one could see her thoughts;',
        ['Ines', 'Her eyelids never, lowered on her lovely eyes,'],
        ['Mark', 'Would veil her gaze, so full of innocence;'],
      ],
      [
        'The Young Smile',
        'No care had left its crease upon her brow;',
        ['Lea', 'All in her was at play: and that young smile,'],
        ['Hugo', 'Which later on the lips in sadness dies,'],
      ],
      [
        'The Swaying Step',
        'No shadow ever veiled that ravishing face,',
        ['Sofia', 'That ray of light had never crossed a cloud!'],
        ['Jules', 'Her careless step, uncertain, swaying,'],
      ],
      [
        'The Silver Voice',
        'Floated like a free wave where the day is rocked,',
        ['Nora', 'Or ran for running’s sake; and her silver voice,'],
        ['Omar', 'The clear, pure echo of her childlike soul,'],
      ],
      [
        'Scenes Gone By',
        'But why draw me back toward those scenes gone by?',
        ['Lise', 'Let the wind moan and let the waters murmur;'],
        ['Ben', 'Come back, come back, O my sad thoughts!'],
      ],
    ],
    prose: [
      [
        'One O’Clock in the Morning',
        'At last! alone!',
        ['Tom', 'Nothing can be heard but the rumble of a few late, worn-out cabs.'],
        ['Ines', 'For a few hours we shall have silence, if not rest.'],
        ['Omar', 'At last! the tyranny of the human face has vanished, and I shall suffer only from myself.'],
      ],
      [
        'Windows',
        'Whoever looks in from outside through an open window never sees as much as one who looks at a closed window.',
        ['Ana', 'There is nothing more profound, more mysterious, more fertile, more shadowy, more dazzling than a window lit by a candle.'],
        ['Victor', 'What can be seen in sunlight is always less interesting than what happens behind a pane of glass.'],
        ['Nora', 'In that black or luminous hole life lives, life dreams, life suffers.'],
      ],
      [
        'Get Drunk',
        'One must always be drunk.',
        ['Paul', 'That is everything: it is the only question.'],
        ['Claire', 'So as not to feel the horrible burden of Time that breaks your shoulders and bends you toward the earth, you must get drunk without respite.'],
        ['Jules', 'But on what?'],
      ],
      [
        'The Artist’s Confiteor',
        'How piercing are the ends of autumn days!',
        ['Mark', 'Ah! piercing to the point of pain!'],
        ['Lea', 'for there are certain delicious sensations whose vagueness does not exclude intensity; and there is no point sharper than that of the Infinite.'],
        ['Ben', 'Great delight it is to drown one’s gaze in the immensity of sky and sea!'],
      ],
      [
        'The Port',
        'A port is a charming dwelling for a soul worn out by life’s struggles.',
        ['Hugo', 'The breadth of the sky, the moving architecture of the clouds, the changing colors of the sea, the twinkling of the lighthouses, make a prism marvelously fit to amuse the eyes without ever tiring them.'],
        ['Sofia', 'The slender shapes of the ships, with their intricate rigging, to which the swell gives harmonious oscillations, serve to keep alive in the soul a taste for rhythm and beauty.'],
        ['Lise', 'And above all, there is a kind of mysterious and aristocratic pleasure, for one who has neither curiosity nor ambition left, in watching, lying in the belvedere or leaning on the jetty, all the comings and goings of those who leave and those who return, of those who still have the strength to want, the wish to travel or to grow rich.'],
      ],
    ],
  },
}

// The week's title and opening lines: { title, lines: [{ id, first_name,
// body, user_id }] }, the first line The Neighbor's. `week` is its Monday, "2026-12-14".
export function openingOf(game, lang, week) {
  const sets = (OPENINGS[lang] ?? OPENINGS.fr)[game]
  const weeks = Math.round((Date.parse(`${week}T12:00:00Z`) - Date.parse('2026-12-14T12:00:00Z')) / (7 * 864e5))
  const [title, first, ...next] = sets[((weeks % sets.length) + sets.length) % sets.length]
  return {
    title,
    lines: [
      { id: `opening-0`, first_name: OPENING_AUTHOR, body: first, user_id: 'the-neighbor' },
      ...next.map(([name, body], i) => ({ id: `opening-${i + 1}`, first_name: name, body, user_id: `made-up-${name}` })),
    ],
  }
}
