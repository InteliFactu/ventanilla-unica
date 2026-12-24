import { literalEscapes } from '../literalEscapes'

/** The characters a PDF literal string stands for, its outer parentheses removed (ISO 32000-1, 7.3.4.2). */
export const unescapeLiteralString = (inner: string): string =>
  inner.replaceAll(
    /\\([0-7]{1,3})|\\(\r\n|[\s\S])|\r\n?/g,
    (_match, octal?: string, escaped?: string) => {
      if (octal !== undefined)
        return String.fromCharCode(Number.parseInt(octal, 8) & 0xff)
      if (escaped === undefined) return '\n'
      return literalEscapes[escaped] ?? escaped
    },
  )
