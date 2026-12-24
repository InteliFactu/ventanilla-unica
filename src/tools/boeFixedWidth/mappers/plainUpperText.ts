/**
 * Upper case without accents or punctuation, as the BOE designs ask for
 * alphanumeric fields. Ñ and Ç stay: the design keeps them in ISO-8859-1. A
 * letter without one of those forms is refused.
 */
export const plainUpperText = (value: string): string => {
  const text = value
    .toUpperCase()
    .normalize('NFD')
    .replace(/N\u{303}/gu, '\u{D1}')
    .replace(/C\u{327}/gu, '\u{C7}')
    .replace(/\p{Mn}/gu, '')
  // A blank instead of a letter would file another name; ª and º are marks.
  const lost = /(?![A-Z\u{D1}\u{C7}\u{AA}\u{BA}])[\p{L}\u{FFFD}]/u.exec(text)
  if (lost)
    throw new Error(
      `"${value}": the BOE file has no "${lost[0]}", only A-Z, Ñ and Ç; write it with those letters`,
    )
  return text
    .replace(/[^A-Z0-9\u{D1}\u{C7} ]/gu, ' ')
    .replace(/ {2,}/g, ' ')
    .trim()
}
