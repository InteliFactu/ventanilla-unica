import { readSelectOptions } from '../../../html/parsers/readSelectOptions'

/** The values of a select's options, without the "0" placeholder the sede puts first. */
export const selectOptionValues = (
  html: string,
  name: string,
): readonly string[] =>
  readSelectOptions(html, name)
    .map((option) => option.value)
    .filter((value) => value !== '0')
