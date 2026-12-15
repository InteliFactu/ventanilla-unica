import type { IncomeGroup } from '../types/IncomeGroup'
import { read111Cents } from '../validators/read111Cents'

/** One cash income group, boxes 01-03 or 07-09. */
export const build111Group = (text: string): IncomeGroup => {
  const [count = '', gross = '', withheld = '', extra] = text.split('/')
  const income = read111Cents(gross)
  const tax = read111Cents(withheld)
  if (
    extra !== undefined ||
    !/^\d{1,8}$/.test(count) ||
    tax > income ||
    Number(count) > 0 !== income > 0
  )
    throw new Error('Invalid modelo 111 count/gross/withheld')
  return {
    record:
      count.padStart(8, '0') +
      String(income).padStart(17, '0') +
      String(tax).padStart(17, '0'),
    tax,
  }
}
