// TEMPORARY: proposals for a simpler code e-mail, side by side.
//   node supabase/functions/send-email/options.mjs
// writes public/email/options.html, seen at localhost:5173/email/options.html.
// Each is drawn with the fonts every e-mail app has (Georgia, the system's
// sans), as Gmail shows it: Gmail loads no web fonts, so NeighborFont only
// appears as the wordmark's image (public/email/wordmark.png). Delete this
// file and options.html once one is chosen (and only when asked).
import { writeFileSync } from 'node:fs'

const CODE = '482913'
const WORDMARK = '/email/wordmark.png' // https://www.theneighborr.com/email/wordmark.png once chosen
const SERIF = "font-family:Georgia,'Times New Roman',serif"
const SANS = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif"
const MONO = "font-family:'SF Mono',Menlo,Consolas,'Courier New',monospace"

const page = (body, bg = '#FFFFF2') => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:${bg}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${bg}"><tr><td align="center" style="padding:36px 20px 44px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:460px">${body}</table>
</td></tr></table></body></html>`

const logo = (align = 'center') => `<tr><td align="${align}" style="padding:0 0 36px"><img src="${WORDMARK}" width="150" alt="The Neighbor" style="display:block;border:0;width:150px;height:auto"></td></tr>`

// The layout chosen (D): white, the wordmark, one line, the code, one line.
// Only the code changes from one letter to the next.
const TIMES = "font-family:'Times New Roman',Times,serif"
const HELV = "font-family:'Helvetica Neue',Helvetica,Arial,sans-serif"
const layout = (codeRow) => page(`${logo()}
<tr><td align="center" style="${SANS};font-size:16px;line-height:24px;color:#000">Votre code de connexion</td></tr>
<tr><td align="center" style="padding:18px 0 22px">${codeRow}</td></tr>
<tr><td align="center" style="${SANS};font-size:13px;line-height:20px;color:#777">Valable une heure. Si vous n’avez rien demandé, ignorez cet e-mail.</td></tr>`, '#FFFFFF')
const row = (cells) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${cells}</tr></table>`
const digits = CODE.split('')
const SUBJECT = `${CODE} est votre code The Neighbor`

// The six boxes, each a hand-drawn image laid behind its digit
// (public/email/box-<style>-<1…6>.png). `digit` draws what goes inside.
const boxes = (style, digit) =>
  row(digits
    .map((d, i) => `<td style="padding:0 3px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="46" height="58" align="center" valign="middle" background="/email/box-${style}-${i + 1}.png" style="width:46px;height:58px;background-image:url('/email/box-${style}-${i + 1}.png');background-size:46px 58px;background-repeat:no-repeat">${digit(d)}</td></tr></table></td>`)
    .join(''))
// Text digits, in fonts e-mail apps have (copyable, and iOS can offer the
// code), and image digits, in the site's fonts (public/email/digit-*.png:
// they look right everywhere, but the code then only copies from the
// subject).
const text = (family, size) => (d) => `<span style="font-family:${family};font-size:${size}px;line-height:58px;color:#000">${d}</span>`
const image = (name) => (d) => `<img src="/email/digit-${name ? `${name}-` : ''}${d}.png" width="26" height="43" alt="${d}" style="display:inline-block;vertical-align:middle;width:26px;height:43px;border:0">`

const BASKERVILLE = "Baskerville,'Baskerville Old Face','Times New Roman',serif"
const CODE_BOXES = boxes('b', text(BASKERVILLE, 27))
const BASK = `font-family:${BASKERVILLE}`
// The code as chosen (M3, 27px); only what stands around it changes.
const around = (top, bottom, bg = '#FFFFFF', align = 'center') => page(`${logo(align)}${top}
<tr><td align="${align}" style="padding:18px 0 22px">${CODE_BOXES}</td></tr>${bottom}`, bg)
const foot = (s, align = 'center') => `<tr><td align="${align}" style="${s}">Valable une heure. Si vous n’avez rien demandé, ignorez cet e-mail.</td></tr>`

const HEADING = `<tr><td align="center" style="${BASK};font-size:20px;line-height:26px;color:#000">Votre code</td></tr>`
const FOOT = foot(`${BASK};font-style:italic;font-size:15px;line-height:22px;color:#666`)
// H, with or without the wordmark and the heading.
const h = ({ wordmark, heading }) => page(`${wordmark ? logo() : ''}${heading ? HEADING : ''}
<tr><td align="center" style="padding:${heading ? 18 : 0}px 0 22px">${CODE_BOXES}</td></tr>${FOOT}`, '#FFFFF2')

// H2 (no wordmark, "Votre code" above): only what stands under the boxes
// changes.
const h2 = (under, heading = HEADING) => page(`${heading}
<tr><td align="center" style="padding:18px 0 0">${CODE_BOXES}</td></tr>${under}`, '#FFFFF2')
const line = (style, words, pad = 22) => `<tr><td align="center" style="padding:${pad}px 0 0;${style}">${words}</td></tr>`
const GREY = 'color:#8a8a80'

const OPTIONS = [
  { letter: 'e', note: 'La phrase en tout petit, gris, 18px sous les cases.', html: h2(line(`${SANS};font-size:11px;line-height:16px;color:#aaa69a`, 'Valable une heure. Si vous n’avez rien demandé, ignorez cet e-mail.', 18)) },
].map((o) => ({ subject: SUBJECT, ...o }))

const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
const cards = OPTIONS.map(
  ({ letter, note, subject, html }) => `<figure>
<div class="head"><span class="letter">${letter}</span><span class="note">${note}</span></div>
<div class="inbox"><b>The Neighbor</b><span>${subject}</span></div>
<iframe srcdoc="${escape(html)}"></iframe></figure>`,
).join('')

writeFileSync(
  new URL('../../../public/email/options.html', import.meta.url),
  `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>E-mail du code · propositions</title>
<style>
@font-face { font-family: NeighborFont; src: url('/NeighborFont-Regular.otf'); }
body{margin:0;padding:40px 30px;background:#E7E5DA;font-family:-apple-system,system-ui,sans-serif;display:flex;flex-wrap:wrap;gap:40px;justify-content:center}
figure{margin:0;width:520px;max-width:92vw}
.head{display:flex;gap:12px;align-items:baseline;margin-bottom:10px}
.letter{font-family:NeighborFont,serif;font-size:40px;color:#FF1919}
.note{font-size:14px;color:#444}
.inbox{display:flex;gap:10px;font-size:14px;background:#fff;border-radius:10px 10px 0 0;padding:10px 14px;border-bottom:1px solid #eee}
.inbox span{color:#444}
iframe{display:block;width:100%;height:440px;border:0;border-radius:0 0 10px 10px;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.1)}
</style></head><body>${cards}</body></html>`,
)
console.log('wrote public/email/options.html')
