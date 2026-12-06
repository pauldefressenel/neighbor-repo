import { useCallback, useEffect, useState } from 'react'
import { useAccount } from './account'
import { addComment, deleteComment, fetchComments, openAccount } from './commentsData'
import { shortDate } from '../shared/dates.js'
import DrawnFrame from './DrawnFrame'
import Rule from './Rule'
import './Comments.css'

// The comments under an article (ArticlePage.jsx), shown while
// ACCOUNTS_OPEN: one flat list, oldest first, each with its author's first
// name and date, then the form. Only a signed-in neighbour with a profile
// may write; anyone else is asked to sign in, which opens the header's
// account panel. A comment appears at once; its author may delete it. Set
// plainly, the name and date over the words (A on /:lang/comment-options,
// chosen after speech bubbles, F, and a centred list, D, were tried).
const WORDS = {
  fr: {
    title: 'Commentaires',
    none: 'Pas encore de commentaire.',
    placeholder: 'Votre commentaire',
    post: 'Publier',
    signIn: 'Se connecter',
    toComment: 'pour commenter.',
    finish: 'Terminez la création de votre compte pour commenter.',
    remove: 'Supprimer',
    removeConfirm: 'Supprimer ce commentaire ?',
    failed: 'Le commentaire n’a pas pu être publié. Réessayez.',
    unreadable: 'Les commentaires n’ont pas pu être chargés.',
  },
  en: {
    title: 'Comments',
    none: 'No comments yet.',
    placeholder: 'Your comment',
    post: 'Post',
    signIn: 'Sign in',
    toComment: 'to comment.',
    finish: 'Finish creating your account to comment.',
    remove: 'Delete',
    removeConfirm: 'Delete this comment?',
    failed: 'The comment couldn’t be posted. Please try again.',
    unreadable: 'The comments couldn’t be loaded.',
  },
}

const MAX = 2000

export default function Comments({ articleId, lang, onCount }) {
  const w = WORDS[lang] ?? WORDS.en
  const { ready, member } = useAccount()
  const [comments, setComments] = useState(undefined)
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const load = useCallback(() => fetchComments(articleId).then(setComments), [articleId])
  useEffect(() => {
    load()
  }, [load])

  const post = async (e) => {
    e.preventDefault()
    const text = body.trim()
    if (!text || busy) return
    setBusy(true)
    setError(null)
    const ok = await addComment(articleId, text)
    if (ok) {
      setBody('')
      await load()
    } else setError(w.failed)
    setBusy(false)
  }

  const remove = async (id) => {
    if (!window.confirm(w.removeConfirm)) return
    if (await deleteComment(id)) setComments((list) => list.filter((c) => c.id !== id))
  }

  const count = comments?.length ?? 0
  // The article page shows the count at its top.
  useEffect(() => {
    onCount?.(count)
  }, [count, onCount])

  return (
    <section className="comments" aria-label={w.title}>
      <Rule className="comments-rule" />
      {/* The title, and on its right, for anyone who can't write yet, the
          way to sign in. */}
      <div className="comments-top">
        <h2 className="comments-title">
          {w.title}
          {count > 0 && <span className="comments-count">{count}</span>}
        </h2>
        {ready && (!member || member.needsProfile) && (
          <p className="comments-signin">
            {!member ? (
              <>
                <button type="button" className="comments-link" onClick={openAccount}>
                  {w.signIn}
                </button>{' '}
                {w.toComment}
              </>
            ) : (
              <button type="button" className="comments-link" onClick={openAccount}>
                {w.finish}
              </button>
            )}
          </p>
        )}
      </div>

      {comments === null && <p className="comments-empty">{w.unreadable}</p>}
      {comments?.length === 0 && <p className="comments-empty">{w.none}</p>}
      {count > 0 && (
        <ol className="comments-list">
          {comments.map((c) => (
            <li key={c.id} className="comment">
              <p className="comment-head">
                <span className="comment-name">{c.first_name}</span>
                <span className="comment-date">{shortDate(c.created_at, lang)}</span>
                {member?.id === c.user_id && (
                  <button type="button" className="comment-remove" onClick={() => remove(c.id)}>
                    {w.remove}
                  </button>
                )}
              </p>
              <p className="comment-body">{c.body}</p>
            </li>
          ))}
        </ol>
      )}

      {ready && member && !member.needsProfile && (
          <form className="comments-form" onSubmit={post}>
            <span className="comments-field">
              <textarea
                className="comments-input"
                value={body}
                onChange={(e) => {
                  setBody(e.target.value)
                  if (error) setError(null)
                }}
                placeholder={w.placeholder}
                maxLength={MAX}
                rows={4}
                disabled={busy}
                aria-label={w.placeholder}
              />
              <DrawnFrame seed={1} wobble={0.5} />
            </span>
            <button type="submit" className="comments-post" disabled={busy || !body.trim()}>
              <DrawnFrame fill seed={2} wobble={0.5} />
              <span>{w.post}</span>
            </button>
            {error && <p className="comments-error">{error}</p>}
          </form>
      )}
    </section>
  )
}
