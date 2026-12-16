import { htmlToText } from '../../../html/htmlToText'

/** Read a cell's text, or the name of the icon Rayuela shows instead of it. */
export const readRayuelaMark = (attributes: string, content: string): string =>
  htmlToText(content) ||
  (/\bcelda(Negativo|Positivo)\b/.exec(attributes)?.[1] ?? '')
