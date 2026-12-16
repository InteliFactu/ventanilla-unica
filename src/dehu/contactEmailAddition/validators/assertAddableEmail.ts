import { isEmailAddress } from '../../../rolece/validators/isEmailAddress'
import { asRecord } from '../../api/asRecord'
import { readContactSlots } from '../../contactEmailRemoval/mappers/readContactSlots'

/**
 * Throws unless `email` can be added to the contact the way the DEHU front
 * adds it: a well-formed address not yet listed, a free slot (the front stops
 * at five) and an existing contact, since the first one is created with a
 * POST that is not built.
 */
export const assertAddableEmail = (current: unknown, email: string): void => {
  if (!isEmailAddress(email))
    throw new Error(`DEHU: ${email} is not an email address`)
  const record = asRecord(current) ?? {}
  const slots = readContactSlots(record)
  if (slots.some((slot) => slot.email.toLowerCase() === email.toLowerCase()))
    throw new Error(`DEHU: ${email} is already among the contact emails`)
  if (slots.length >= 5)
    throw new Error('DEHU: the contact already holds five emails, the most')
  const push = record['contactoPush']
  if (slots.length === 0 && !(Array.isArray(push) && push.length > 0))
    throw new Error(
      'DEHU: the holder has no contact yet; creating one (the POST) is not built',
    )
}
