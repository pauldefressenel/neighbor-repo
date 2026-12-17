import { supabase } from './supabase'

// The games' lines (supabase/migrations/…_game_lines.sql): read by
// everyone through the game_text view, written and deleted by their
// signed-in author, one a day per game and language. A new poem and a new
// story start each Monday, Paris time; the database sets a line's week.

// The Monday of this week in Paris, as "2026-12-14".
export function thisWeek() {
  const paris = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }))
  const back = (paris.getDay() + 6) % 7
  paris.setDate(paris.getDate() - back)
  const pad = (n) => String(n).padStart(2, '0')
  return `${paris.getFullYear()}-${pad(paris.getMonth() + 1)}-${pad(paris.getDate())}`
}

// The game's lines that week, oldest first: [{ id, user_id, body,
// created_at, first_name }], or null if they couldn't be read.
export async function fetchLines(game, lang, week) {
  const { data, error } = await supabase
    .from('game_text')
    .select('id, user_id, body, created_at, first_name')
    .eq('game', game)
    .eq('lang', lang)
    .eq('week', week)
    .order('created_at', { ascending: true })
  return error ? null : data
}

// The weeks the game has text in, newest first: ["2026-12-14", …].
export async function fetchWeeks(game, lang) {
  const { data, error } = await supabase
    .from('game_text')
    .select('week')
    .eq('game', game)
    .eq('lang', lang)
    .order('week', { ascending: false })
  if (error) return []
  return [...new Set(data.map((r) => r.week))]
}

// 'ok', 'today' (already one today) or 'error'.
export async function addLine(game, lang, body) {
  const { error } = await supabase.from('game_lines').insert({ game, lang, body })
  if (!error) return 'ok'
  return error.code === '23505' ? 'today' : 'error'
}

export async function deleteLine(id) {
  const { error } = await supabase.from('game_lines').delete().eq('id', id)
  return !error
}
