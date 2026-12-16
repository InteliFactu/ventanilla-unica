import { asRecord } from '../../api/asRecord'
import { contactSlotFields } from '../../contactEmailRemoval/mappers/contactSlotFields'
import { readContactSlots } from '../../contactEmailRemoval/mappers/readContactSlots'
import { assertAddableEmail } from '../validators/assertAddableEmail'
import { frontConfirmationFlag } from './frontConfirmationFlag'

/**
 * The PUT body the DEHU front sends when an email is added on "Datos de
 * contacto y avisos" (its `addNewEmail`, then `ContactMapper.mapTo`): the
 * current slots in order and the new address in the next free one. Each
 * `emailN_confirmacion` carries the front's boolean form flag rather than the
 * record's status: `false` for the new address, the "Verificar" state DEHU
 * mails a code for, and `frontConfirmationFlag` for the listed ones; empty
 * slots carry 0, as the front's `?? 0` does. Fails as `assertAddableEmail`
 * does.
 */
export const contactWithEmail = (
  current: unknown,
  email: string,
  legalTextId: string,
): Record<string, unknown> => {
  assertAddableEmail(current, email)
  const record = asRecord(current) ?? {}
  return {
    nif: record['nif'],
    telefono: record['telefono'] ?? null,
    noticeTime: record['noticeTime'] ?? null,
    legalTextId: Number(legalTextId),
    contactoPush: Array.isArray(record['contactoPush'])
      ? record['contactoPush']
      : [],
    ...contactSlotFields([
      ...readContactSlots(record).map((slot) => ({
        email: slot.email,
        status: frontConfirmationFlag(slot.status),
      })),
      { email, status: false },
    ]),
  }
}
