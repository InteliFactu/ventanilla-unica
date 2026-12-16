import { readAttribute } from '../../../html/readAttribute'

/** Whether a page holds an `<input name="...">`, blank or not. */
export const hasInput = (html: string, name: string): boolean =>
  [...html.matchAll(/<input\b[^>]*>/gi)].some(
    ([input]) => readAttribute(input, 'name') === name,
  )
