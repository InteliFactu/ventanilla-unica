import { describe, expect, it } from 'vitest'

import { readFiscalCalendar } from './readFiscalCalendar'

describe('readFiscalCalendar', () => {
  it('answers the third-quarter VAT deadline of 2026', () => {
    const calendar = readFiscalCalendar({
      ejercicio: 2026,
      modelo: '303',
      periodo: '3t',
    })
    expect(calendar.ejercicio).toBe(2026)
    expect(calendar.aplazamiento).toContain('next working day')
    expect(calendar.fuentes[0]).toMatch(/^https:\/\/sede\.agenciatributaria/)
    expect(calendar.plazos).toEqual([
      expect.objectContaining({
        modelo: '303',
        periodo: '3T',
        ejercicioDevengo: 2026,
        presentacion: { desde: '2026-10-01', hasta: '2026-10-20' },
        domiciliacion: { desde: '2026-10-01', hasta: '2026-10-15' },
      }),
    ])
  })

  it('files the fourth quarter of the previous year in January', () => {
    const [entry] = readFiscalCalendar({
      ejercicio: 2026,
      modelo: '130',
      periodo: '4T',
    }).plazos
    expect(entry?.ejercicioDevengo).toBe(2025)
    expect(entry?.presentacion.hasta).toBe('2026-01-30')
    expect(entry?.domiciliacion?.hasta).toBe('2026-01-27')
  })

  it('says which part of a year is verified', () => {
    const calendar = readFiscalCalendar({ ejercicio: 2027 })
    expect(calendar.cobertura).toContain('only the fourth quarter of 2026')
    expect(
      calendar.plazos.map((entry) => [
        entry.modelo,
        entry.domiciliacion?.hasta,
        entry.presentacion.hasta,
      ]),
    ).toEqual(
      expect.arrayContaining([
        ['111', '2027-01-15', '2027-01-20'],
        ['115', '2027-01-15', '2027-01-20'],
        ['130', '2027-01-27', '2027-02-01'],
        ['303', '2027-01-27', '2027-02-01'],
      ]),
    )
    expect(calendar.plazos).toHaveLength(4)
    expect(readFiscalCalendar({ ejercicio: 2026 })).not.toHaveProperty(
      'cobertura',
    )
  })

  it('leaves out the direct debit of a modelo that carries no payment', () => {
    const [entry] = readFiscalCalendar({
      ejercicio: 2026,
      modelo: '347',
    }).plazos
    expect(entry).not.toHaveProperty('domiciliacion')
    expect(entry?.presentacion).toEqual({ hasta: '2026-03-02' })
  })

  it.each([
    [2025, '2025-09-30'],
    [2026, '2026-11-02'],
  ])('gives the last direct-debit day of modelo 102 in %i', (year, day) => {
    const [entry] = readFiscalCalendar({
      ejercicio: year,
      modelo: '102',
    }).plazos
    expect(entry?.domiciliacion?.hasta).toBe(day)
  })

  it('lists every deadline of a year in date order', () => {
    const plazos = readFiscalCalendar({ ejercicio: 2025 }).plazos
    const days = plazos.map((entry) => entry.presentacion.hasta)
    expect(days).toEqual([...days].sort())
    expect(new Set(plazos.map((entry) => entry.modelo))).toEqual(
      new Set(['100', '102', '303', '714', '718']),
    )
  })

  it('refuses a year that was not verified', () => {
    expect(() => readFiscalCalendar({ ejercicio: 2024 })).toThrow(
      'the 2024 calendar is not verified against the AEAT; verified years: 2025, 2026, 2027',
    )
  })

  it('refuses a modelo the year does not list', () => {
    expect(() =>
      readFiscalCalendar({ ejercicio: 2025, modelo: '111' }),
    ).toThrow('modelo 111 is not verified in the 2025 calendar')
  })

  it.each(['T3', 'Q3', '09'])(
    'refuses the period %s instead of listing no deadline',
    (periodo) => {
      expect(() =>
        readFiscalCalendar({ ejercicio: 2026, modelo: '303', periodo }),
      ).toThrow(/has no deadline in the 2026 calendar; periods: .*3T/)
    },
  )
})
