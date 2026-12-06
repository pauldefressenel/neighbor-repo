import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { openAccount } from './commentsData'
import Rule from './Rule'
import {
  Arrivals,
  Conversation,
  Countries,
  Game,
  Habitat,
  NEIGHBOURHOOD_WORDS as W,
  Window,
  useNeighbourhood,
} from './neighbourhood'
import './NeighbourhoodIdeasPage.css'

// TEMPORARY: what the Voisinage page could hold besides the neighbours,
// /:lang/neighborhood-ideas. The neighbours are seen through a small
// drawn window; a click opens it full screen, where they stroll about
// ("their natural habitat"). Around it: the latest arrivals, the
// conversation (the latest comments, with their article), the game of the
// day (a mock: "Qui a écrit ?" isn't built), where the neighbours read
// from. Real neighbours and comments. Delete this file, its CSS and its
// route once one is chosen (and only when asked).

const OPTIONS = {
  A: 'A wide window on top; under it three columns: new neighbours, the conversation, the game of the day',
  B: 'Two columns: a tall window with the count on the left, the conversation and the arrivals on the right',
  C: 'The letters page: the conversation is the page, the window small in the margin',
  D: 'The title beside a round window, where they read from, then the game of the day, then the conversation',
  E: 'A weekly gazette: this week in the neighbourhood, in newspaper columns, the window as its picture',
}

function Option({ letter, d, w, lang, open }) {
  const { neighbours, comments } = d
  switch (letter) {
    case 'A':
      return (
        <div className="nhi-page">
          <h2 className="nhi-title">{w.title}</h2>
          <Window neighbours={neighbours} w={w} onOpen={open} count={neighbours.length} />
          <div className="nhi-three">
            <Arrivals neighbours={neighbours} w={w} lang={lang} />
            <Conversation comments={comments} w={w} lang={lang} />
            <Game w={w} />
          </div>
        </div>
      )
    case 'B':
      return (
        <div className="nhi-page">
          <h2 className="nhi-title">{w.title}</h2>
          <div className="nhi-two">
            <div>
              <Window neighbours={neighbours} w={w} shape="tall" onOpen={open} count={neighbours.length} />
              <button type="button" className="nhi-join" onClick={openAccount}>{w.join}</button>
            </div>
            <div>
              <Conversation comments={comments} w={w} lang={lang} />
              <Rule />
              <Arrivals neighbours={neighbours} w={w} lang={lang} max={3} />
            </div>
          </div>
        </div>
      )
    case 'C':
      return (
        <div className="nhi-page nhi-letters">
          <div>
            <h2 className="nhi-title nhi-title--left">{w.letters}</h2>
            <Conversation comments={comments} w={w} lang={lang} title=" " large />
          </div>
          <aside>
            <Window neighbours={neighbours} w={w} shape="small" onOpen={open} />
            <Arrivals neighbours={neighbours} w={w} lang={lang} max={3} />
          </aside>
        </div>
      )
    case 'D':
      return (
        <div className="nhi-page">
          <div className="nhi-porch">
            <Window neighbours={neighbours} w={w} shape="round" onOpen={open} />
            <div>
              <h2 className="nhi-title nhi-title--left">{w.title}</h2>
              <p className="nhi-lead">{w.count(neighbours.length)}</p>
              <Countries neighbours={neighbours} w={w} />
            </div>
          </div>
          <Game w={w} large />
          <Conversation comments={comments} w={w} lang={lang} />
        </div>
      )
    case 'E': {
      const week = d.weekAgo
      const newOnes = neighbours.filter((n) => new Date(n.created_at) > week).length
      const newComments = comments.filter((c) => new Date(c.created_at) > week).length
      return (
        <div className="nhi-page nhi-gazette">
          <p className="nhi-kicker nhi-center">{w.title}</p>
          <h2 className="nhi-gazette-head">{w.week}</h2>
          <p className="nhi-lead nhi-center">{w.weekLead(newOnes, newComments)}</p>
          <Rule />
          <div className="nhi-gazette-cols">
            <Conversation comments={comments} w={w} lang={lang} />
            <div>
              <Window neighbours={neighbours} w={w} shape="tall" onOpen={open} count={neighbours.length} />
            </div>
            <div>
              <Arrivals neighbours={neighbours} w={w} lang={lang} max={3} />
              <Game w={w} />
            </div>
          </div>
        </div>
      )
    }
    default:
      return null
  }
}

export default function NeighbourhoodIdeasPage() {
  const { lang } = useParams()
  const w = W[lang] ?? W.en
  const d = useNeighbourhood(lang)
  const [habitat, setHabitat] = useState(false)
  return (
    <div className="nhi">
      {Object.entries(OPTIONS).map(([letter, note]) => (
        <section key={letter} className="nhi-option">
          <div className="nhi-head">
            <span className="nhi-letter">{letter}</span>
            <span className="nhi-note">{note}</span>
          </div>
          <Option letter={letter} d={d} w={w} lang={lang} open={() => setHabitat(true)} />
        </section>
      ))}
      {habitat && <Habitat neighbours={d.neighbours} w={w} onClose={() => setHabitat(false)} />}
    </div>
  )
}
