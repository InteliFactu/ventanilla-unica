import { describe, expect, it } from 'vitest'

import type { StaNotification } from '../types/StaNotification'
import { selectDistinctNotifications } from './selectDistinctNotifications'

const notification: StaNotification = {
  role: 'interesado',
  tab: 'pendiente',
  reference: 'P1',
  expediente: '2020/1X',
  subject: 'Requerimiento',
  action: 'Requerimiento',
  status: 'Pendiente',
  madeAvailableAt: '2020-10-21T19:49:35',
  resolvedAt: '',
  recipient: 'ANA',
}

describe('selectDistinctNotifications', () => {
  it('keeps one of the rows equal in every field, in the order listed', () => {
    const other = { ...notification, reference: 'P2' }
    expect(
      selectDistinctNotifications([
        notification,
        { ...notification },
        other,
        { ...notification },
      ]),
    ).toEqual([notification, other])
  })

  it.each([
    { role: 'representante' as const },
    { tab: 'aceptada' },
    { expediente: '2020/2X' },
    { recipient: 'EVA' },
  ])('keeps a row that differs in %o', (difference) => {
    const rows = [notification, { ...notification, ...difference }]
    expect(selectDistinctNotifications(rows)).toEqual(rows)
  })

  it('keeps every row without a reference', () => {
    const rows = [
      { ...notification, reference: '' },
      { ...notification, reference: '' },
    ]
    expect(selectDistinctNotifications(rows)).toEqual(rows)
  })
})
