import { perceptorColumns } from '../perceptorColumns'

/**
 * Refuse a header with an unknown or repeated column, or without a mandatory
 * one: the amounts under it would be read as 0.
 */
export const assertPerceptorColumns = (columns: readonly string[]): void => {
  const missing = [...perceptorColumns]
    .filter(([name, mandatory]) => mandatory && !columns.includes(name))
    .map(([name]) => name)
  const unknown = columns.filter(
    (name, index) =>
      !perceptorColumns.has(name) || columns.indexOf(name) !== index,
  )
  if (missing.length === 0 && unknown.length === 0) return
  throw new Error(
    [
      `modelo 190: the CSV header (line 1) takes these columns, separated by commas: ${[...perceptorColumns.keys()].join(',')}.`,
      ...(missing.length > 0 ? [`Missing: ${missing.join(', ')}.`] : []),
      ...(unknown.length > 0
        ? [`Unknown or repeated: ${unknown.join(', ')}.`]
        : []),
    ].join(' '),
  )
}
