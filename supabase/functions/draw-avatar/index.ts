// @ts-nocheck: plain JavaScript, like send-email, so Deno's type checks
// don't stop a deploy over missing annotations.
// Draws a neighbour's portrait from their selfie, as the 128 imported ones
// were drawn (the old project's server, skandydafab/the-neighbor, called the
// same OpenAI image editor with the selfie and the activity). The website's
// account panel uploads the selfie to the private `photos` bucket under the
// neighbour's id, then calls this with its path and the activity; the
// drawing goes to the public `avatars` bucket under the same id, and its path
// comes back. It becomes the neighbour's portrait only when they keep it
// (the panel sets profiles.avatar_path).
//
// The prompt and settings are the old server's: the selfie alone, the
// activity, 1024×1536 on a transparent background (PNG, which
// the small copy can be made from here).
//
// A neighbour gets DAILY drawings a day (public.avatar_drawings,
// supabase/migrations/20261207000000_avatar_drawings.sql).
//
// Secrets (Edge Functions > Secrets, or `supabase secrets set`):
//   OPENAI_API_KEY      platform.openai.com > API keys
//   OPENAI_IMAGE_MODEL  optional, gpt-image-2.5-flare by default (gpt-image-1,
//                       the old project's, was retired on 2026-10-23). Flare
//                       and Sunburst cost the same; Flare is the quicker,
//                       Sunburst finer, which a small cartoon doesn't need.
//                       The price is the quality's: medium.
// SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are given to
// every function. Deployed with JWT checks (the caller is a signed-in
// neighbour):
//   npx supabase functions deploy draw-avatar --project-ref btwgwcmxercrdrncqerp --use-api
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { Image } from 'https://deno.land/x/imagescript@1.3.0/mod.ts'

const DAILY = 5

// Beside each drawing, its small copy, `<name>.small.png`, 180px high, for
// the neighbours' rows and the panel's card (import/make-small-avatars.mjs
// made those of the imported portraits).
const SMALL = 180

// The old project's prompt, word for word (getPrompt in its server.js):
// with the activity when there is one.
const RULES = `
COMPOSITION RULES (CRITICAL):
- Full body visible from hair to feet
- Character appears small-to-medium scale in the canvas
- Clear empty space above the head and below the feet
- Draw clearly defined hair matching the style of the reference photo unless the subject in the reference photo is bald.
- Do not crop any part of the character
- Character centered with breathing room on all sides
`

const prompt = (activity) =>
  activity
    ? `
Using the provided photo as reference, create an original baby character for the comic strip "Peanuts".

The character is clearly doing this activity: ${activity}
${RULES}
STYLE RULES:
- Solid opaque skin
- Clean cartoon shading
- No facial hair
- No background
`
    : `
Using the provided photo as reference, create an original baby character for the comic strip "Peanuts".
${RULES}
STYLE RULES:
- Solid opaque skin color
- Clean cartoon shading
- No facial hair
- No background
`

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'post_only' }, 405)

  // Who is asking: the neighbour whose session token comes with the call.
  const url = Deno.env.get('SUPABASE_URL')
  const asUser = createClient(url, Deno.env.get('SUPABASE_ANON_KEY'), {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  })
  const { data: auth } = await asUser.auth.getUser()
  const user = auth?.user
  if (!user) return json({ error: 'signed_out' }, 401)

  const { photo, activity: rawActivity } = await req.json().catch(() => ({}))
  const activity = typeof rawActivity === 'string' ? rawActivity.trim().slice(0, 80) : ''
  if (typeof photo !== 'string' || !photo.startsWith(`${user.id}/`)) return json({ error: 'bad_photo' }, 400)

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'))

  // A few a day: each one is a paid call.
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  const { count } = await admin
    .from('avatar_drawings')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('created_at', since)
  if ((count ?? 0) >= DAILY) return json({ error: 'too_many', left: 0 }, 429)

  const { data: selfie, error: noSelfie } = await admin.storage.from('photos').download(photo)
  if (noSelfie) return json({ error: 'bad_photo' }, 400)

  const form = new FormData()
  form.append('model', Deno.env.get('OPENAI_IMAGE_MODEL') || 'gpt-image-2.5-flare')
  form.append('prompt', prompt(activity))
  form.append('size', '1024x1536')
  form.append('background', 'transparent')
  form.append('quality', 'medium')
  form.append('output_format', 'png')
  form.append('image', new File([selfie], 'selfie.jpg', { type: selfie.type || 'image/jpeg' }))

  const response = await fetch('https://api.openai.com/v1/images/edits', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}` },
    body: form,
  })
  const result = await response.json().catch(() => null)
  const b64 = result?.data?.[0]?.b64_json
  if (!response.ok || !b64) {
    console.error('openai', response.status, JSON.stringify(result?.error ?? result).slice(0, 500))
    const refused = result?.error?.code === 'moderation_blocked'
    return json({ error: refused ? 'refused' : 'not_drawn' }, 502)
  }

  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
  const path = `${user.id}/${Date.now()}.png`
  const { error: notStored } = await admin.storage.from('avatars').upload(path, bytes, { contentType: 'image/png' })
  if (notStored) return json({ error: 'not_drawn' }, 500)
  try {
    const small = (await Image.decode(bytes)).resize(Image.RESIZE_AUTO, SMALL)
    await admin.storage.from('avatars').upload(path.replace(/\.png$/, '.small.png'), await small.encode(), { contentType: 'image/png' })
  } catch (error) {
    // The page falls back on the full drawing.
    console.error('small copy', String(error))
  }

  await admin.from('avatar_drawings').insert({ user_id: user.id, photo_path: photo, avatar_path: path, activity })
  return json({ path, left: DAILY - (count ?? 0) - 1 })
})
