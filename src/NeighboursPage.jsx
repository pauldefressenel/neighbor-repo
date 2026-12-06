import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { i18n } from './i18n'
import PageTitle from './PageTitle'
import { Arrivals, Conversation, Game, Habitat, NEIGHBOURHOOD_WORDS, Window, useNeighbourhood } from './neighbourhood'
import './NeighboursPage.css'

// Neighbors, in both languages (/:lang/neighbors, while NEIGHBORHOOD_OPEN), A on
// /:lang/neighborhood-ideas: the title, then a wide drawn window onto the
// neighbourhood, a few neighbours strolling behind its panes, which opens
// full screen on every neighbour in their habitat; under it three columns:
// the newest neighbours, the conversation (the latest comments) and the
// game of the day, a mock marked "soon". The pieces are in neighbourhood.jsx.
// (VoisinagePage.jsx, the sign-up mock-up this replaced, is set aside.)
export default function NeighboursPage() {
  const { lang } = useParams()
  const t = i18n[lang] ?? i18n.en
  const w = NEIGHBOURHOOD_WORDS[lang] ?? NEIGHBOURHOOD_WORDS.en
  const { neighbours, comments } = useNeighbourhood(lang)
  const [habitat, setHabitat] = useState(false)

  return (
    <main className="main neighbours-page">
      <PageTitle>{t.neighborhood}</PageTitle>
      <div className="neighbours-body">
        <Window neighbours={neighbours} w={w} onOpen={() => setHabitat(true)} count={neighbours.length || null} />
        <div className="nhi-three">
          <Arrivals neighbours={neighbours} w={w} lang={lang} />
          <Conversation comments={comments} w={w} lang={lang} />
          <Game w={w} />
        </div>
      </div>
      {habitat && <Habitat neighbours={neighbours} w={w} onClose={() => setHabitat(false)} />}
    </main>
  )
}
