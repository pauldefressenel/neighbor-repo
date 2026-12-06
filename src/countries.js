// The countries a neighbour may say they live in, for the profile step
// (AccountPanel.jsx). Their names come from the browser (Intl), shown in the
// page's language and sorted in it; the profile stores the English name,
// as the 128 imported neighbours' `location` already does ("France").

// Today's two-letter region codes: the ones Intl still names but that are
// gone, merged, not countries or kept for tests are left out.
const CODES = `AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI
BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU
CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB
GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HN HR HT HU ID IE IL IM
IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK
LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW
MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR
PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS
ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY
UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW`.split(/\s+/)

const english = new Intl.DisplayNames(['en'], { type: 'region' })
const lists = {}

// [{ value: English name, label: name in `lang` }], sorted by label.
export function countries(lang) {
  if (!lists[lang]) {
    const local = new Intl.DisplayNames([lang], { type: 'region' })
    lists[lang] = CODES.map((code) => ({ value: english.of(code), label: local.of(code) })).sort((a, b) =>
      a.label.localeCompare(b.label, lang),
    )
  }
  return lists[lang]
}
