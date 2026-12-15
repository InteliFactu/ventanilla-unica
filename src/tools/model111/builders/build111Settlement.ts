import type { CliOptions } from '../../../cli/types/CliOptions'
import { read111Cents } from '../validators/read111Cents'

/** Page 01 positions 487-551. Only positive NRC settlements are supported. */
export const build111Settlement = (
  options: CliOptions,
  total: number,
): string => {
  const previous = options['complementaria']
  const credit = options['anterior']
  if (
    (previous === undefined) !== (credit === undefined) ||
    (previous !== undefined && !/^111\d{10}$/.test(previous))
  )
    throw new Error(
      'Supply a 13-digit --complementaria reference together with --anterior',
    )
  const paid = read111Cents(credit ?? '0,00')
  if (!Number.isSafeInteger(total) || total <= paid)
    throw new Error('Expected a positive payable balance within safe precision')
  return (
    [total, paid, total - paid]
      .map((value) => String(value).padStart(17, '0'))
      .join('') + (previous ? 'X' + previous : ' '.repeat(14))
  )
}
