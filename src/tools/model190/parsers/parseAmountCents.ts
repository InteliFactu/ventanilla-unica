/**
 * "1396.58", "1396,58" or "1.396,58" -> 139658. With a comma the comma is the
 * decimal mark and dots group the thousands in threes; without one a dot is the
 * decimal mark. Anything else is refused, never guessed.
 */
export const parseAmountCents = (value: string, column: string): number => {
  const text = value.trim() === '' ? '0' : value.trim()
  const normalized = /^(?:\d+|\d{1,3}(?:\.\d{3})+),\d{1,2}$/.test(text)
    ? text.replaceAll('.', '').replace(',', '.')
    : text
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized))
    throw new Error(`modelo 190: ${column} "${value}" is not an amount`)
  const [whole = '0', decimals = ''] = normalized.split('.')
  return Number(whole) * 100 + Number(decimals.padEnd(2, '0'))
}
