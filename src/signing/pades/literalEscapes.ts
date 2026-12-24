/** What a backslash and this character stand for in a PDF literal string; before an end of line it continues the string. */
export const literalEscapes: Readonly<Record<string, string>> = {
  n: '\n',
  r: '\r',
  t: '\t',
  b: '\b',
  f: '\f',
  '\n': '',
  '\r': '',
  '\r\n': '',
}
