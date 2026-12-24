import { pdfDocEncodingLetters } from '../pdfDocEncodingLetters'
import { unescapeLiteralString } from './unescapeLiteralString'

/**
 * The text of a PDF text string as the file writes it, literal `( )` or
 * hexadecimal `< >`: UTF-16BE or UTF-8 behind their byte order marks,
 * PDFDocEncoding otherwise (ISO 32000-2, 7.9.2.2).
 */
export const decodeTextString = (raw: string): string => {
  const inner = raw.slice(1, -1)
  const digits = inner.replaceAll(/\s/g, '')
  const bytes = raw.startsWith('<')
    ? Buffer.from(digits.length % 2 === 0 ? digits : `${digits}0`, 'hex')
    : Buffer.from(unescapeLiteralString(inner), 'latin1')
  const mark = bytes.toString('hex', 0, 3)
  if (mark.startsWith('feff')) return new TextDecoder('utf-16be').decode(bytes)
  if (mark === 'efbbbf') return new TextDecoder().decode(bytes)
  return Array.from(
    bytes,
    (byte) => pdfDocEncodingLetters.get(byte) ?? String.fromCharCode(byte),
  ).join('')
}
