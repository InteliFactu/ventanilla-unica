import { asRecord } from '../../api/asRecord'
import { remainingContactEmails } from '../../contactEmailRemoval/mappers/remainingContactEmails'
import type { DehuEmailAddition } from '../types/DehuEmailAddition'

/** The emails the contact lists after adding `email`: the current ones read as `dehu contacto` reads them, then the new one unconfirmed. */
export const plannedContactEmails = (
  current: unknown,
  email: string,
): DehuEmailAddition['emails'] => [
  ...remainingContactEmails(asRecord(current) ?? {}),
  { email, confirmed: false },
]
