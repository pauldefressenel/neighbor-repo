import { supabase } from './supabase'

// Readers' comments under an article (supabase/migrations/…_comments.sql):
// read by everyone through the article_comments view, written and deleted
// by their signed-in author. An article is named by its Sanity `_id`.

// The article's comments, oldest first: [{ id, user_id, body, created_at,
// first_name }], or null if they couldn't be read.
export async function fetchComments(articleId) {
  const { data, error } = await supabase
    .from('article_comments')
    .select('id, user_id, body, created_at, first_name')
    .eq('article_id', articleId)
    .order('created_at', { ascending: true })
  return error ? null : data
}

// Each returns true when it worked.
export async function addComment(articleId, body) {
  const { error } = await supabase.from('comments').insert({ article_id: articleId, body })
  return !error
}

export async function deleteComment(id) {
  const { error } = await supabase.from('comments').delete().eq('id', id)
  return !error
}

// The header's account link listens for this (Layout.jsx), so "Sign in to
// comment" opens the account panel.
export const openAccount = () => window.dispatchEvent(new Event('neighbor:open-account'))
