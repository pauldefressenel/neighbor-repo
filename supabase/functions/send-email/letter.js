// The e-mail that carries the sign-in code, kept short (chosen on the
// proposals sheet, public/email/options.html): on the site's paper, "Votre
// code", the six digits set wide apart, and one small grey line under them. The code is also at the head of the subject, so it can
// be read from the notification. Used by index.ts (the Send Email Hook) and
// by preview.mjs. Plain JavaScript with no imports, so Node can load it as
// it is for the preview.
//
// E-mail apps load no web fonts (Gmail above all), so everything is in
// fonts they have: Baskerville (Apple's; Times elsewhere) and the system's
// sans. The digits are text, so the code can be copied and iOS can offer
// it. (They once stood in hand-drawn boxes, images an app holds back in the
// spam folder; without them the letter reads the same everywhere.)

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
// language but 'en' is French.
export function letter({ lang, code }) {
  const en = lang === 'en'
  const w = WORDS[en ? 'en' : 'fr']

  const boxes = String(code)
    .split('')
    .map((digit) => `<td width="52" align="center" style="width:52px;${BASKERVILLE};font-size:27px;line-height:58px;color:#000000">${digit}</td>`)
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
