import { readContactSlots } from '../../contactEmailRemoval/mappers/readContactSlots'
import type { DehuContactSlot } from '../../contactEmailRemoval/types/DehuContactSlot'

/** The filled slot of a DEHU contact record holding `email`, ignoring case, if any. */
export const selectContactSlot = (
  contact: unknown,
  email: string,
): DehuContactSlot | undefined =>
  readContactSlots(contact).find(
    (slot) => slot.email.toLowerCase() === email.toLowerCase(),
  )
