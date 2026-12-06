// The neighbours' Supabase project (see the root CLAUDE.md and
// supabase/migrations), the same one the app reads (mobile/src/supabase.js).
// Articles stay in Sanity; this is only for the readers. The key is the
// project's public one, made to ship inside pages: it can read only what the
// database's rules let anyone read (the `neighbours` view, the public
// avatars), and a signed-in neighbour their own profile.
import { createClient } from '@supabase/supabase-js'

const URL = 'https://btwgwcmxercrdrncqerp.supabase.co'
const KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ0d2d3Y214ZXJjcmRybmNxZXJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE2NDY1NjgsImV4cCI6MjEwNzIyMjU2OH0.zO6bUbvaVXJsnw3_SG5Xui5U8vLJ_IHcNFvy5NAx8RM'

// The session is kept in the browser's localStorage (supabase-js's default),
// so a neighbour stays signed in from one visit to the next. Sign-in is by a
// code typed in, not a link, so there is nothing to read from the URL.
export const supabase = createClient(URL, KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
})

// A neighbour's avatar, from its path in the public `avatars` bucket.
export const avatarUrl = (path) => `${URL}/storage/v1/object/public/avatars/${path}`

// Its small copy, 180px high, beside it (`<name>.small.png`, made by the
// draw-avatar function and import/make-small-avatars.mjs): what lists of
// neighbours show. Fall back on avatarUrl if it fails to load.
export const smallAvatarUrl = (path) => avatarUrl(path.replace(/\.[a-z]+$/i, '.small.png'))
