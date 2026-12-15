import { euroTextToCents } from '../../../aeat/paymentLetter/mappers/euroTextToCents'
import { isEuroAmountText } from '../../../aeat/paymentLetter/validators/isEuroAmountText'

export const read111Cents = (text: string): number => {
  if (!isEuroAmountText(text))
    throw new Error('Expected euros with two decimals, e.g. 10,00')
  const cents = euroTextToCents(text)
  if (!Number.isSafeInteger(cents))
    throw new Error('Amount exceeds safe precision')
  return cents
}
