import { describe, expect, it } from 'vitest'

import { isIsoDate } from './isIsoDate'

describe('isIsoDate', () => {
  it('accepts a real calendar date as YYYY-MM-DD', () => {
    expect(isIsoDate('2024-02-29')).toBe(true)
  })

  it.each(['2026-02-31', '2026-13-01', '2026-00-10', '30/09/2026', ''])(
    'rejects %j',
    (value) => {
      expect(isIsoDate(value)).toBe(false)
    },
  )
})
