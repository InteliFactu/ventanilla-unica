import { describe, expect, it } from 'vitest'
import { zkMadridDate } from './zkMadridDate'

describe('zkMadridDate', () => {
  it('sends Madrid midnight as UTC, in summer and in winter', () => {
    expect(zkMadridDate('28082025')).toBe('2025.8.27.22.0.0.0')
    expect(zkMadridDate('31122025')).toBe('2025.12.30.23.0.0.0')
  })

  it('refuses another format', () => {
    expect(() => zkMadridDate('2025-12-31')).toThrow('invalid date')
  })
})
