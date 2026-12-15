import type { CliOptions } from '../../../cli/types/CliOptions'
import { read111Cents } from '../../../tools/model111/validators/read111Cents'
import { read111Period } from '../../../tools/model111/validators/read111Period'
import { normalizeIban } from '../../accountPayment/mappers/normalizeIban'
import { hasValidCccDigits } from '../../accountPayment/validators/hasValidCccDigits'
import { isSpanishIban } from '../../accountPayment/validators/isSpanishIban'
import type { DebitFields } from '../types/DebitFields'

export const validateDebitFields = (options: CliOptions): DebitFields => {
  const period = read111Period(options)
  const idimp = options['importe'] ?? ''
  const idiban = normalizeIban(options['iban'] ?? '')
  const modelo = options['modelo']
  if ((modelo !== '111' && modelo !== '303') || read111Cents(idimp) <= 0)
    throw new Error('Expected modelo 111 or 303 with a positive amount')
  if (!isSpanishIban(idiban) || !hasValidCccDigits(idiban))
    throw new Error('Invalid Spanish bank account')
  return {
    idmod: modelo,
    idejf: period.slice(0, 4),
    idper: period.slice(4),
    idnif: options['nif'] ?? '',
    idimp: idimp.replaceAll('.', ''),
    idiban,
  }
}
