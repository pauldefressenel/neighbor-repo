// Italics in a plain text field (a card's excerpt): the writer puts the words
// between asterisks in the Studio, "un *mot* en italique", and the website and
// the app set them in italic. Returns the text's pieces in order, each with
// `italic` true or false; an asterisk left without its pair stays as it is.
export const italicParts = (text) => {
  if (!text) return []
  const parts = []
  const re = /\*([^*\n]+)\*/g
  let last = 0
  let m
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), italic: false })
    parts.push({ text: m[1], italic: true })
    last = re.lastIndex
  }
  if (last < text.length) parts.push({ text: text.slice(last), italic: false })
  return parts
}

// The text without its asterisks, for where italics can't be shown.
export const plainText = (text) => italicParts(text).map((p) => p.text).join('')
