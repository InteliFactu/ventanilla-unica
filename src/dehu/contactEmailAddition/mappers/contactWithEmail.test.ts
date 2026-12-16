import { describe, expect, it } from 'vitest'

import { contactWithEmail } from './contactWithEmail'

const added = 'advisor@example.org'
const current = {
  nif: '00000000T',
  email1: 'owner@example.org',
  email1_confirmacion: 1,
  telefono: null,
  noticeTime: '24x7',
  contactoPush: [],
  updatedAt: '2026-01-01',
}

describe('contactWithEmail', () => {
  it('keeps the slots, adds the email with the front flags and drops server-only fields', () => {
    expect(contactWithEmail(current, added, '7')).toEqual({
      nif: '00000000T',
      telefono: null,
      noticeTime: '24x7',
      legalTextId: 7,
      contactoPush: [],
      email1: 'owner@example.org',
      email1_confirmacion: false,
      email2: added,
      email2_confirmacion: false,
      email3: null,
      email3_confirmacion: 0,
      email4: null,
      email4_confirmacion: 0,
      email5: null,
      email5_confirmacion: 0,
    })
  })

  it('sends true only for a listed email still waiting for its code, as the front does', () => {
    const body = contactWithEmail(
      {
        ...current,
        email2: 'pending@example.org',
        email2_confirmacion: '0',
        email3: 'other@example.org',
        email3_confirmacion: 2,
        email4: 'off@example.org',
        email4_confirmacion: 3,
      },
      added,
      '7',
    )
    expect(body).toMatchObject({
      email1_confirmacion: false,
      email2_confirmacion: true,
      email3_confirmacion: false,
      email4_confirmacion: false,
      email5: added,
      email5_confirmacion: false,
    })
  })

  it('refuses a malformed, listed or sixth email and a holder with no contact', () => {
    expect(() => contactWithEmail(current, 'not-an-email', '7')).toThrow(
      'not an email address',
    )
    expect(() => contactWithEmail(current, 'OWNER@example.org', '7')).toThrow(
      'already among',
    )
    const full = Object.fromEntries(
      [1, 2, 3, 4, 5].flatMap((slot): [string, unknown][] => [
        [`email${String(slot)}`, `e${String(slot)}@example.org`],
        [`email${String(slot)}_confirmacion`, 1],
      ]),
    )
    expect(() => contactWithEmail(full, 'x@example.org', '7')).toThrow(
      'five emails',
    )
    expect(() =>
      contactWithEmail({ nif: '00000000T' }, 'x@example.org', '7'),
    ).toThrow('POST')
  })
})
