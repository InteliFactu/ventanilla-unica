import { isDehuEmailConfirmed } from '../../contact/mappers/isDehuEmailConfirmed'
import type { DehuEmailRemoval } from '../types/DehuEmailRemoval'
import { readContactSlots } from './readContactSlots'

/** The emails a contact body leaves, with `emailN_confirmacion` 1 or 2 read as confirmed, as `dehu contacto` and `dehu verificar-email` read them. */
export const remainingContactEmails = (
  body: Readonly<Record<string, unknown>>,
): DehuEmailRemoval['remaining'] =>
  readContactSlots(body).map((slot) => ({
    email: slot.email,
    confirmed: isDehuEmailConfirmed(slot.status),
  }))
