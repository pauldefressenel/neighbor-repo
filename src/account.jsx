import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { ACCOUNTS_OPEN } from './sections'
import { supabase } from './supabase'

// Where the code e-mail's language travels (see sendCode).
const SITE = 'https://www.theneighborr.com'

// The reader's account, from Supabase Auth, as in the app
// (mobile/src/account.js): signed in or not, their first name, whether they
// get the newsletter (their profile's `newsletter`) and in which language
// (`letter_lang` in the user's metadata, apart from `lang`, the language of
// the code's e-mail, which follows the site at each sign-in). Signing up
// and signing in are the same two steps, an address and then the six-digit
// code e-mailed to it; a new address then has no profile until the reader
// gives their first name and answers the newsletter question. Then they may
// make their portrait from a selfie (drawAvatar, keepAvatar). Provided in App.jsx, above the language, so switching language keeps
// it. Shown in AccountDrawer.jsx.
// Exported for the comparison page's stand-in neighbour (TEMPORARY).
// eslint-disable-next-line react-refresh/only-export-components
export const AccountContext = createContext(null)

// What the panel shows of the neighbour's own profile.
const PROFILE = 'first_name, last_name, location, activity, avatar_path, newsletter, created_at'

// A selfie is made smaller in the browser before it is sent (the model
// works at about 1024px anyway).
const SELFIE_SIZE = 1280

// The motifs: two of the phone menu's doodles that lie in a neighbour's
// account panel (AccountHome.jsx), which they pick among five and may move
// about. Kept in the user's metadata (`motifs`: the two shapes and where
// each lies, in % of the panel), as a matter of looks alone.
// eslint-disable-next-line react-refresh/only-export-components
export const MOTIFS = ['sun', 'snail', 'lamp', 'leaf', 'flower']
const MOTIFS_START = { shapes: ['sun', 'leaf'], spots: [[17, 30], [84, 30]] }
const spotOk = (s) => Array.isArray(s) && s.length === 2 && s.every((v) => typeof v === 'number' && v >= 0 && v <= 100)
const readMotifs = (m) =>
  m &&
  Array.isArray(m.shapes) &&
  m.shapes.length === 2 &&
  m.shapes.every((s) => MOTIFS.includes(s)) &&
  m.shapes[0] !== m.shapes[1] &&
  Array.isArray(m.spots) &&
  m.spots.length === 2 &&
  m.spots.every(spotOk)
    ? m
    : MOTIFS_START

export function AccountProvider({ children }) {
  const [user, setUser] = useState(null)
  // The motifs as just changed, shown at once while Supabase keeps them.
  const [motifs, setMotifsNow] = useState({ id: null, value: null })
  // Whether the saved session has been read yet, so the header doesn't say
  // "Sign in" for an instant to someone signed in.
  const [ready, setReady] = useState(!ACCOUNTS_OPEN)
  // The profile as fetched, with the id of the user it belongs to, so a
  // change of user reads as "not loaded yet" without resetting it in an
  // effect. `profile` is undefined while it loads, null for an account
  // without one yet.
  const [loaded, setLoaded] = useState({ id: null, data: undefined })
  const profile = user && loaded.id === user.id ? loaded.data : undefined
  const setProfile = (update) =>
    setLoaded((l) => ({ ...l, data: typeof update === 'function' ? update(l.data) : update }))

  // The saved session on load, then every sign-in, sign-out and change.
  // Not while accounts are closed: nobody can sign in, so Supabase isn't
  // asked.
  useEffect(() => {
    if (!ACCOUNTS_OPEN) return
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = user?.id
  useEffect(() => {
    if (!userId) return
    let live = true
    supabase
      .from('profiles')
      .select(PROFILE)
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error }) => live && !error && setLoaded({ id: userId, data }))
    return () => {
      live = false
    }
  }, [userId])

  const value = useMemo(
    () => ({
      ready: ready && (!user || profile !== undefined),
      member: user
        ? {
            id: user.id,
            email: user.email,
            firstName: profile?.first_name ?? null,
            lastName: profile?.last_name ?? null,
            location: profile?.location ?? null,
            activity: profile?.activity ?? null,
            avatarPath: profile?.avatar_path ?? null,
            // null until answered: it is asked, never ticked in advance.
            newsletter: profile?.newsletter ?? null,
            letterLang: user.user_metadata?.letter_lang ?? user.user_metadata?.lang ?? null,
            since: profile?.created_at ?? null,
            // A new neighbour, whose code was accepted but who hasn't given
            // their first name yet.
            needsProfile: profile === null,
            hasPassword: Boolean(user.user_metadata?.has_password),
            motifs: motifs.id === user.id && motifs.value ? motifs.value : readMotifs(user.user_metadata?.motifs),
          }
        : null,
      // Each returns null when it worked, else the message to show. The
      // same address signs up and signs in, so the account is created if it
      // doesn't exist. `lang`, the page's language, picks the code
      // e-mail's: Supabase keeps `data` only for a new account, so it also
      // rides in `emailRedirectTo` (unused otherwise, the code being typed
      // in), which the send-email function (supabase/functions/send-email)
      // reads first. It reaches the function only if it is one of the
      // project's Redirect URLs (Authentication > URL Configuration); else
      // Supabase puts the Site URL in its place and the function falls back
      // on the language stored on the account.
      sendCode: async (email, lang) => {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: { shouldCreateUser: true, data: { lang }, emailRedirectTo: `${SITE}/${lang}` },
        })
        return error ? sendError(error, lang) : null
      },
      verifyCode: async (email, token, lang) => {
        const { data, error } = await supabase.auth.verifyOtp({ email, token, type: 'email' })
        if (error) return codeError(error, lang)
        if (data.user?.user_metadata?.lang !== lang) supabase.auth.updateUser({ data: { lang } })
        return null
      },
      // Signing in with a password, once the neighbour has chosen one (on
      // the welcome step, or later from the account panel). The code by
      // e-mail stays the other way in, for anyone who forgot it or never
      // chose one.
      signInWithPassword: async (email, password, lang) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) return passwordError(error, lang)
        if (data.user?.user_metadata?.lang !== lang) supabase.auth.updateUser({ data: { lang } })
        return null
      },
      // Choosing or changing the password, signed in (just after a code,
      // or from the panel). `has_password` in the user's metadata lets the
      // panel say "change" rather than "choose".
      // It doesn't look at `user`, which is still null when the sign-up form
      // sets the password chosen on its first screen, right after the code.
      setPassword: async (password, lang) => {
        if (password.length < PASSWORD_MIN) return messages(lang).shortPassword
        const { error } = await supabase.auth.updateUser({ password, data: { has_password: true } })
        if (!error) return null
        if (error.name === 'AuthSessionMissingError') return messages(lang).signedOut
        if (error.code === 'same_password') return null
        if (error.code === 'weak_password') return messages(lang).shortPassword
        return messages(lang).passwordNotSaved
      },
      // The welcome's answers: the first and last names, the country (its
      // English name), the newsletter and, if wanted, its language. The last
      // name stays private: the neighbours view shows the first name only.
      saveProfile: async ({ firstName, lastName, location, newsletter, letterLang }, lang) => {
        if (!user) return messages(lang).signedOut
        const { data, error } = await supabase
          .from('profiles')
          .upsert({ id: user.id, first_name: firstName, last_name: lastName, location, newsletter })
          .select(PROFILE)
          .single()
        if (error) return messages(lang).profile
        if (letterLang) await supabase.auth.updateUser({ data: { letter_lang: letterLang } })
        setProfile(data)
        return null
      },
      setFirstName: async (firstName, lang) => {
        if (!user || !profile) return messages(lang).signedOut
        const { error } = await supabase.from('profiles').update({ first_name: firstName }).eq('id', user.id)
        if (error) return messages(lang).profile
        setProfile((p) => ({ ...p, first_name: firstName }))
        return null
      },
      // The names and the country, changed from the panel.
      saveDetails: async ({ firstName, lastName, location }, lang) => {
        if (!user || !profile) return messages(lang).signedOut
        const { data, error } = await supabase
          .from('profiles')
          .update({ first_name: firstName, last_name: lastName, location })
          .eq('id', user.id)
          .select(PROFILE)
          .single()
        if (error) return messages(lang).profile
        setProfile(data)
        return null
      },
      // A portrait drawn from a selfie: the selfie goes to the private
      // `photos` bucket under the neighbour's id, then the draw-avatar
      // function draws it (supabase/functions/draw-avatar). Returns
      // { path, left } (the drawing, not yet kept, and how many more may be
      // asked for today) or { error }.
      // `selfie` is the photo as readSelfie made it.
      drawAvatar: async (selfie, activity, lang) => {
        if (!user) return { error: messages(lang).signedOut }
        const m = messages(lang)
        const photo = `${user.id}/selfie-${Date.now()}.jpg`
        const { error: notSent } = await supabase.storage.from('photos').upload(photo, selfie, { contentType: 'image/jpeg' })
        if (notSent) return { error: m.notDrawn }
        const { data, error } = await supabase.functions.invoke('draw-avatar', { body: { photo, activity } })
        if (error) {
          const code = await error.context?.json?.().then((b) => b.error).catch(() => null)
          return { error: code === 'too_many' ? m.tooManyDrawings : code === 'refused' ? m.refused : m.notDrawn }
        }
        return data
      },
      // Keeping a drawing: it becomes the neighbour's portrait, shown on
      // the neighbours' wall with their first name, country and activity.
      keepAvatar: async (path, activity, lang) => {
        if (!user || !profile) return messages(lang).signedOut
        const { data, error } = await supabase
          .from('profiles')
          .update({ avatar_path: path, activity: activity || null })
          .eq('id', user.id)
          .select(PROFILE)
          .single()
        if (error) return messages(lang).profile
        setProfile(data)
        return null
      },
      setNewsletter: async (newsletter) => {
        if (!user || !profile) return
        setProfile((p) => ({ ...p, newsletter }))
        await supabase.from('profiles').update({ newsletter }).eq('id', user.id)
      },
      setMotifs: (value) => {
        if (!user) return
        setMotifsNow({ id: user.id, value })
        supabase.auth.updateUser({ data: { motifs: value } })
      },
      setLetterLang: (letterLang) => supabase.auth.updateUser({ data: { letter_lang: letterLang } }),
      signOut: () => supabase.auth.signOut(),
      // Deletes the account and everything that hangs off it (the profile
      // goes with the user), through delete_my_account()
      // (supabase/migrations/20261205000000_delete_account.sql), then signs
      // out.
      deleteAccount: async (lang) => {
        const { error } = await supabase.rpc('delete_my_account')
        if (error) return messages(lang).notDeleted
        await supabase.auth.signOut({ scope: 'local' })
        return null
      },
    }),
    [ready, user, profile, motifs],
  )

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}

// Supabase's errors, in the reader's words, as in the app.
const MESSAGES = {
  fr: {
    signedOut: 'Vous n’êtes pas connecté.',
    profile: 'Cela n’a pas pu être enregistré. Réessayez.',
    notDeleted: 'Le compte n’a pas pu être supprimé. Réessayez, ou écrivez-nous.',
    tooManyCodes: 'Trop de codes demandés. Réessayez dans une minute.',
    invalid: "Cette adresse n'est pas valide.",
    notSent: "Le code n'a pas pu partir. Réessayez.",
    expired: 'Ce code ne fonctionne pas ou a expiré.',
    tooManyTries: 'Trop d’essais. Réessayez dans une minute.',
    wrongCode: 'Ce code ne fonctionne pas.',
    wrongPassword: 'Adresse ou mot de passe incorrect.',
    shortPassword: 'Le mot de passe doit faire au moins 6 caractères.',
    passwordNotSaved: 'Le mot de passe n’a pas pu être enregistré. Réessayez.',
    badPhoto: 'Cette image n’a pas pu être lue. Essayez une autre photo.',
    notDrawn: 'Le portrait n’a pas pu être dessiné. Réessayez.',
    tooManyDrawings: 'Vous avez demandé assez de portraits pour aujourd’hui. Revenez demain.',
    refused: 'Cette photo n’a pas pu être dessinée. Essayez-en une autre, de vous seul.',
  },
  en: {
    signedOut: 'You are not signed in.',
    profile: 'This could not be saved. Try again.',
    notDeleted: 'The account could not be deleted. Try again, or write to us.',
    tooManyCodes: 'Too many codes asked for. Try again in a minute.',
    invalid: "This address doesn't look right.",
    notSent: 'The code could not be sent. Try again.',
    expired: "This code doesn't work or has expired.",
    tooManyTries: 'Too many tries. Try again in a minute.',
    wrongCode: "This code doesn't work.",
    wrongPassword: 'Wrong address or password.',
    shortPassword: 'The password needs at least 6 characters.',
    passwordNotSaved: 'The password could not be saved. Try again.',
    badPhoto: 'This image couldn’t be read. Try another photo.',
    notDrawn: 'The portrait couldn’t be drawn. Try again.',
    tooManyDrawings: 'That’s enough portraits for today. Come back tomorrow.',
    refused: 'This photo couldn’t be drawn. Try another, of you alone.',
  },
}
const messages = (lang) => MESSAGES[lang] ?? MESSAGES.en

function sendError(error, lang) {
  const m = messages(lang)
  if (error.status === 429 || error.code === 'over_email_send_rate_limit') return m.tooManyCodes
  if (error.code === 'email_address_invalid') return m.invalid
  return m.notSent
}

function codeError(error, lang) {
  const m = messages(lang)
  if (error.code === 'otp_expired') return m.expired
  if (error.status === 429) return m.tooManyTries
  return m.wrongCode
}

function passwordError(error, lang) {
  const m = messages(lang)
  if (error.status === 429) return m.tooManyTries
  return m.wrongPassword
}

// The chosen photo made at most SELFIE_SIZE wide or high, as a JPEG: read
// as soon as it is chosen, so the panel shows it (as `url`) before it is
// sent, and says at once if the browser can't read it (an iPhone's HEIC
// outside Safari). Returns { blob, url } or { error }.
// eslint-disable-next-line react-refresh/only-export-components
export async function readSelfie(file, lang) {
  try {
    const blob = await shrink(file)
    return { blob, url: URL.createObjectURL(blob) }
  } catch {
    return { error: messages(lang).badPhoto }
  }
}

// An iPhone's HEIC photo is read by the browser only in Safari; elsewhere
// it is turned into a JPEG first, by heic-to (libheif), loaded only then.
const isHeic = (file) => /hei[cf]$/i.test(file.type) || /\.hei[cf]$/i.test(file.name)

async function decode(file) {
  try {
    return await createImageBitmap(file)
  } catch (error) {
    if (!isHeic(file)) throw error
    const { heicTo } = await import('heic-to')
    return createImageBitmap(await heicTo({ blob: file, type: 'image/jpeg', quality: 0.92 }))
  }
}

async function shrink(file) {
  const bitmap = await decode(file)
  const scale = Math.min(1, SELFIE_SIZE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail()), 'image/jpeg', 0.88))
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAccount = () => useContext(AccountContext)

// Loose on purpose: the server will have the last word.
// eslint-disable-next-line react-refresh/only-export-components
export const isEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text.trim())

// A password's least length (Supabase asks for 6; we ask for 8).
export const PASSWORD_MIN = 6

// The code sent by e-mail: six digits.
export const CODE_LENGTH = 6
