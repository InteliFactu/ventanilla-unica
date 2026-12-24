import { asRecord } from '../../api/asRecord'

/** The `items` array of a DEHU notifications API answer, unread; an answer without it is an error, not an empty list. */
export const rawNotificationItems = (json: unknown): readonly unknown[] => {
  const items = asRecord(json)?.['items']
  if (!Array.isArray(items))
    throw new Error('DEHU: the notifications answer has no items array')
  return items
}
