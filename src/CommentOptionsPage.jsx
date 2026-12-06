import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from './supabase'
import { shortDate } from '../shared/dates.js'
import DrawnFrame from './DrawnFrame'
import Rule from './Rule'
import './Comments.css'
import './CommentOptionsPage.css'

// TEMPORARY: designs for the comments under an article, /:lang/comment-options.
// Each letter shows the real comments (the latest few, whatever their
// article) and the form as a signed-in neighbour sees it, at the article's
// width. Only how they are set changes. Delete this file, its CSS and its
// route once one is chosen (and only when asked).

const WORDS = {
  fr: { title: 'Commentaires', placeholder: 'Votre commentaire', post: 'Publier', remove: 'Supprimer', by: 'par' },
  en: { title: 'Comments', placeholder: 'Your comment', post: 'Post', remove: 'Delete', by: 'by' },
}

const OPTIONS = {
  A: 'As it is now: the name, then the comment',
  B: 'Letters to the editor: the comment, then a signature under it',
  C: 'Each comment in its own drawn box',
  D: 'Centred, like an article’s heading, a drawn line between comments',
  E: 'The name and date in a margin on the left',
  F: 'Each comment in a drawn speech bubble, the name under its tail',
}

function Form({ w, wide = false }) {
  return (
    <div className={`copt-form${wide ? ' copt-form--wide' : ''}`}>
      <span className="comments-field">
        <textarea className="comments-input" placeholder={w.placeholder} rows={3} readOnly />
        <DrawnFrame seed={1} wobble={0.5} />
      </span>
      <span className="comments-post">
        <DrawnFrame fill seed={2} wobble={0.5} />
        <span>{w.post}</span>
      </span>
    </div>
  )
}

function Title({ w, count, centred }) {
  return (
    <h2 className={`comments-title${centred ? ' copt-title--centred' : ''}`}>
      {w.title}
      <span className="comments-count">{count}</span>
    </h2>
  )
}

function Option({ letter, comments, w, lang }) {
  const date = (c) => shortDate(c.created_at, lang)
  const n = comments.length
  switch (letter) {
    case 'A':
      return (
        <>
          <Title w={w} count={n} />
          <ol className="comments-list">
            {comments.map((c) => (
              <li key={c.id} className="comment">
                <p className="comment-head">
                  <span className="comment-name">{c.first_name}</span>
                  <span className="comment-date">{date(c)}</span>
                </p>
                <p className="comment-body">{c.body}</p>
              </li>
            ))}
          </ol>
          <Form w={w} />
        </>
      )
    case 'B':
      return (
        <>
          <Title w={w} count={n} />
          <ol className="comments-list">
            {comments.map((c) => (
              <li key={c.id} className="copt-letter">
                <p className="comment-body">{c.body}</p>
                <p className="copt-signature">
                  {c.first_name}
                  <span className="copt-signature-date">{date(c)}</span>
                </p>
              </li>
            ))}
          </ol>
          <Form w={w} />
        </>
      )
    case 'C':
      return (
        <>
          <Title w={w} count={n} />
          <ol className="comments-list copt-boxes">
            {comments.map((c, i) => (
              <li key={c.id} className="copt-box">
                <DrawnFrame seed={i} wobble={0.5} />
                <p className="comment-head">
                  <span className="comment-name">{c.first_name}</span>
                  <span className="comment-date">{date(c)}</span>
                </p>
                <p className="comment-body">{c.body}</p>
              </li>
            ))}
          </ol>
          <Form w={w} />
        </>
      )
    case 'D':
      return (
        <>
          <Title w={w} count={n} centred />
          <ol className="comments-list copt-centred">
            {comments.map((c, i) => (
              <li key={c.id}>
                {i > 0 && <Rule className="copt-short-rule" drawn />}
                <p className="copt-centred-name">{c.first_name}</p>
                <p className="copt-centred-date">{date(c)}</p>
                <p className="comment-body">{c.body}</p>
              </li>
            ))}
          </ol>
          <Form w={w} wide />
        </>
      )
    case 'E':
      return (
        <>
          <Title w={w} count={n} />
          <ol className="comments-list">
            {comments.map((c) => (
              <li key={c.id} className="copt-margin">
                <p className="copt-margin-who">
                  <span className="comment-name">{c.first_name}</span>
                  <span className="comment-date">{date(c)}</span>
                </p>
                <p className="comment-body">{c.body}</p>
              </li>
            ))}
          </ol>
          <Form w={w} />
        </>
      )
    case 'F':
      return (
        <>
          <Title w={w} count={n} />
          <ol className="comments-list">
            {comments.map((c, i) => (
              <li key={c.id} className="copt-said">
                <div className="copt-bubble">
                  <DrawnFrame seed={i} wobble={0.5} tail={34} tailSize={0.6} className="copt-flip" />
                  <p className="comment-body">{c.body}</p>
                </div>
                <p className="copt-said-who">
                  <span className="comment-name">{c.first_name}</span>
                  <span className="comment-date">{date(c)}</span>
                </p>
              </li>
            ))}
          </ol>
          <Form w={w} />
        </>
      )
    default:
      return null
  }
}

export default function CommentOptionsPage() {
  const { lang } = useParams()
  const w = WORDS[lang] ?? WORDS.en
  const [comments, setComments] = useState([])
  useEffect(() => {
    supabase
      .from('article_comments')
      .select('id, user_id, body, created_at, first_name')
      .order('created_at', { ascending: true })
      .limit(6)
      .then(({ data }) => setComments(data ?? []))
  }, [])

  return (
    <div className="copt">
      {Object.entries(OPTIONS).map(([letter, note]) => (
        <section key={letter} className="copt-option">
          <div className="copt-head">
            <span className="copt-letter-mark">{letter}</span>
            <span className="copt-note">{note}</span>
          </div>
          <div className="comments copt-comments">
            <Option letter={letter} comments={comments} w={w} lang={lang} />
          </div>
        </section>
      ))}
    </div>
  )
}
