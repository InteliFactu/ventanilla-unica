import { asRecord } from '../../api/asRecord'
import { isDehuEmailConfirmed } from '../../contact/mappers/isDehuEmailConfirmed'
import { readContactSlots } from '../../contactEmailRemoval/mappers/readContactSlots'

/**
 * What a contact had before an update and no longer has after it: an email, an
 * email's confirmation, the phone, the notice hours or a push device. Empty
 * when every earlier notice channel is still there.
 */
export const lostContactChannels = (
  before: unknown,
  after: unknown,
): string[] => {
  const [old, fresh] = [asRecord(before) ?? {}, asRecord(after) ?? {}]
  const statuses = new Map(
    readContactSlots(fresh).map((slot) => [
      slot.email.toLowerCase(),
      slot.status,
    ]),
  )
  const emails = readContactSlots(old).flatMap((slot) => {
    const key = slot.email.toLowerCase()
    if (!statuses.has(key)) return [slot.email]
    return isDehuEmailConfirmed(slot.status) &&
      !isDehuEmailConfirmed(statuses.get(key))
      ? [`confirmation of ${slot.email}`]
      : []
  })
  const fields = ['telefono', 'noticeTime'].filter(
    (name) => (old[name] ?? null) !== (fresh[name] ?? null),
  )
  const [devices, kept] = [old, fresh].map((record) =>
    Array.isArray(record['contactoPush'])
      ? record['contactoPush'].map((device) => JSON.stringify(device))
      : [],
  )
  const push = (devices ?? []).some((device) => !kept?.includes(device))
  return [...emails, ...fields, ...(push ? ['contactoPush'] : [])]
}
