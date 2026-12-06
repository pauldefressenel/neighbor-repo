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
// gives their first name and answers the newsletter question. No avatar for
// now. Provided in App.jsx, above the language, so switching language keeps
// it. Shown in AccountDrawer.jsx.
const AccountContext = createContext(null)

export function AccountProvider({ children }) {
  const [user, setUser] = useState(null)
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
      .select('first_name, newsletter, created_at')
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
            // null until answered: it is asked, never ticked in advance.
            newsletter: profile?.newsletter ?? null,
            letterLang: user.user_metadata?.letter_lang ?? user.user_metadata?.lang ?? null,
            since: profile?.created_at ?? null,
            // A new neighbour, whose code was accepted but who hasn't given
            // their first name yet.
            needsProfile: profile === null,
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
      // The welcome's answers: the first name, the newsletter and, if
      // wanted, its language.
      saveProfile: async ({ firstName, newsletter, letterLang }, lang) => {
        if (!user) return messages(lang).signedOut
        const { data, error } = await supabase
          .from('profiles')
          .upsert({ id: user.id, first_name: firstName, newsletter })
          .select('first_name, newsletter, created_at')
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
      setNewsletter: async (newsletter) => {
        if (!user || !profile) return
        setProfile((p) => ({ ...p, newsletter }))
        await supabase.from('profiles').update({ newsletter }).eq('id', user.id)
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
    [ready, user, profile],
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

// eslint-disable-next-line react-refresh/only-export-components
export const useAccount = () => useContext(AccountContext)

// Loose on purpose: the server will have the last word.
// eslint-disable-next-line react-refresh/only-export-components
export const isEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text.trim())

// The code sent by e-mail: six digits.
export const CODE_LENGTH = 6
