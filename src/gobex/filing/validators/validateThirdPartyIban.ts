import { isSpanishIban } from '../../../iban/isSpanishIban'

/** The normalised Spanish IBAN, checked before any request or interpolation. */
export const validateThirdPartyIban = (value: string): string => {
  const iban = value.replace(/[ -]/g, '').toUpperCase()
  if (!/^ES\d{22}$/.test(iban))
    throw new Error('Junta: --iban must be a Spanish IBAN')
  if (!isSpanishIban(iban)) throw new Error('Junta: invalid IBAN checksum')
  return iban
}
