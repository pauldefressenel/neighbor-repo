import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { i18n } from './i18n'
import PageTitle from './PageTitle'
import { Panel, Windows } from './Village'
import { Arrivals, Conversation, Game, NEIGHBOURHOOD_WORDS, useNeighbourhood } from './neighbourhood'
import './NeighboursPage.css'

// Neighbors, in both languages (/:lang/neighbors, while NEIGHBORHOOD_OPEN):
// the title, then the village's street, edge to edge and scrolled sideways,
// a neighbour at each window (C on /:lang/village-options, drawn larger;
// Village.jsx), whose lodge, café and bookshop open
// what they hold; under it three columns: the newest neighbours, the
// conversation (the latest comments) and the game of the day, a mock
// marked "soon". The columns are in neighbourhood.jsx.
// (VoisinagePage.jsx, the sign-up mock-up this replaced, is set aside.)
export default function NeighboursPage() {
  const { lang } = useParams()
  const t = i18n[lang] ?? i18n.en
  const w = NEIGHBOURHOOD_WORDS[lang] ?? NEIGHBOURHOOD_WORDS.en
  const d = useNeighbourhood(lang)
  const [panel, setPanel] = useState(null)

  return (
    <main className="main neighbours-page">
      <PageTitle>{t.neighborhood}</PageTitle>
      <div className="neighbours-street">{d.neighbours.length > 0 && <Windows d={d} open={setPanel} />}</div>
      <div className="neighbours-body">
        <div className="nhi-three">
          <Arrivals neighbours={d.neighbours} w={w} lang={lang} />
          <Conversation comments={d.comments} w={w} lang={lang} />
          <Game w={w} />
        </div>
      </div>
      <Panel open={panel} onClose={() => setPanel(null)} d={d} w={w} lang={lang} />
    </main>
  )
}
