// The e-mail that carries the sign-in code, kept short (chosen on the
// proposals sheet, public/email/options.html): on the site's paper, "Votre
// code", the six digits each in a box drawn by hand, and one small grey
// line under them. The code is also at the head of the subject, so it can
// be read from the notification. Used by index.ts (the Send Email Hook) and
// by preview.mjs. Plain JavaScript with no imports, so Node can load it as
// it is for the preview.
//
// E-mail apps load no web fonts (Gmail above all), so everything is in
// fonts they have: Baskerville (Apple's; Times elsewhere) and the system's
// sans. The boxes are images (public/email/box-b-1…6.png, served by the
// website), laid behind digits that stay text, so the code can be copied
// and iOS can offer it; an app that shows no background images (Outlook on
// Windows) shows the digits alone.

const ASSETS = 'https://www.theneighborr.com/email'

const BASKERVILLE = "font-family:Baskerville,'Baskerville Old Face','Times New Roman',serif"
const SANS = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"

// Every kind of code (a new address, a known one, a change of address)
// gets the same letter.
const WORDS = {
  fr: {
    subject: (code) => `${code} est votre code The Neighbor`,
    heading: 'Votre code',
    note: 'Valable une heure. Si vous n’avez rien demandé, ignorez cet e-mail.',
  },
  en: {
    subject: (code) => `${code} is your The Neighbor code`,
    heading: 'Your code',
    note: 'Valid for one hour. If you didn’t ask for it, ignore this e-mail.',
  },
}

// The e-mail for one code: its subject, HTML and plain-text versions. Any
// language but 'en' is French. `assets` is where the box images are found
// (the preview points it at the dev server).
export function letter({ lang, code, assets = ASSETS }) {
  const en = lang === 'en'
  const w = WORDS[en ? 'en' : 'fr']

  const boxes = String(code)
    .split('')
    .map((digit, i) => {
      const box = `${assets}/box-b-${(i % 6) + 1}.png`
      return `<td style="padding:0 3px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="46" height="58" align="center" valign="middle" background="${box}" style="width:46px;height:58px;background-image:url('${box}');background-size:46px 58px;background-repeat:no-repeat;${BASKERVILLE};font-size:27px;line-height:58px;color:#000000">${digit}</td></tr></table></td>`
    })
    .join('')

  const html = `<!doctype html>
<html lang="${en ? 'en' : 'fr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${w.subject(code)}</title>
</head>
<body style="margin:0;padding:0;background:#FFFFF2">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FFFFF2">
  <tr><td align="center" style="padding:36px 20px 44px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:460px">
      <tr><td align="center" style="${BASKERVILLE};font-size:20px;line-height:26px;color:#000000">${w.heading}</td></tr>
      <tr><td align="center" style="padding:18px 0 0"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${boxes}</tr></table></td></tr>
      <tr><td align="center" style="padding:18px 0 0;${SANS};font-size:11px;line-height:16px;color:#AAA69A">${w.note}</td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>
`

  // The same words without the markup, for apps that show text only.
  const text = `${w.heading}${en ? ':' : '\u00A0:'} ${code}\n\n${w.note}\n`

  return { subject: w.subject(code), html, text }
}
