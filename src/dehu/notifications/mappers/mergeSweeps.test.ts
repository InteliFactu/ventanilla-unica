import { describe, expect, it } from 'vitest'

import { mergeSweeps } from './mergeSweeps'

describe('mergeSweeps', () => {
  it('adds the pages and the unreadable items of every sweep', () => {
    expect(
      mergeSweeps([
        { notifications: [], pages: 1 },
        { notifications: [], pages: 12, skipped: 2 },
      ]),
    ).toEqual({ notifications: [], count: 0, pages: 13, skipped: 2 })
  })

  it('leaves skipped out when every item was read', () => {
    expect(mergeSweeps([{ notifications: [], pages: 1 }])).toEqual({
      notifications: [],
      count: 0,
      pages: 1,
    })
  })
})
