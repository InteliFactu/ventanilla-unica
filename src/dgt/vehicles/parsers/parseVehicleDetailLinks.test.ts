import { describe, expect, it } from 'vitest'

import { parseVehicleDetailLinks } from './parseVehicleDetailLinks'

describe('parseVehicleDetailLinks', () => {
  it('maps each plate to its signed detail path', () => {
    const html =
      '<a href="/es/mi_dgt/mis-vehiculos/detalle-vehiculo/?matricula=0000AAA&amp;entidad=usuario&amp;ts=1&amp;token=x-Y_z">0000AAA</a>'
    expect(parseVehicleDetailLinks(html)).toEqual(
      new Map([
        [
          '0000AAA',
          '/es/mi_dgt/mis-vehiculos/detalle-vehiculo/?matricula=0000AAA&entidad=usuario&ts=1&token=x-Y_z',
        ],
      ]),
    )
  })
})
