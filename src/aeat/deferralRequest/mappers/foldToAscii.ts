/** Drop accents and anything else outside ASCII: the form is ISO-8859-15 and the client posts UTF-8. */
export const foldToAscii = (text: string): string =>
  text
    .normalize('NFD')
    .replaceAll(/\p{M}/gu, '')
    .replaceAll(/[^\u0020-\u007E]/g, '')
