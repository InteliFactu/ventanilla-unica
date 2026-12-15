/** The first sentence of `text` matching `pattern`, on one line, or undefined. */
export const readTermsSentence = (
  text: string,
  pattern: RegExp,
): string | undefined => pattern.exec(text)?.[0].replaceAll(/\s+/g, ' ').trim()
