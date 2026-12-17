/** JSON with every non-ASCII character as a `\uXXXX` escape, so the text survives whichever charset the server reads the form in. */
export const stringifyAsciiJson = (value: unknown): string =>
  JSON.stringify(value).replaceAll(
    /[\u0080-\uFFFF]/g,
    (unit) => `\\u${unit.charCodeAt(0).toString(16).padStart(4, '0')}`,
  )
