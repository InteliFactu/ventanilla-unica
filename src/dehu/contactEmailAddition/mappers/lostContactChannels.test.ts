import { describe, expect, it } from 'vitest'

import { lostContactChannels } from './lostContactChannels'

describe('lostContactChannels', () => {
  const before = {
    email1: 'Owner@example.org',
    email1_confirmacion: 2,
    telefono: '600000000',
    noticeTime: '24x7',
    contactoPush: [{ id: 1 }, { id: 2 }],
  }

  it('is empty when the update only adds an email', () => {
    expect(
      lostContactChannels(before, {
        ...before,
        email1: 'owner@example.org',
        email1_confirmacion: 1,
        email2: 'advisor@example.org',
        email2_confirmacion: 0,
      }),
    ).toEqual([])
  })

  it('names each channel that is gone or changed', () => {
    expect(lostContactChannels(before, {})).toEqual([
      'Owner@example.org',
      'telefono',
      'noticeTime',
      'contactoPush',
    ])
    expect(
      lostContactChannels(before, {
        ...before,
        email1_confirmacion: 0,
        contactoPush: [{ id: 1 }],
      }),
    ).toEqual(['confirmation of Owner@example.org', 'contactoPush'])
  })
})
