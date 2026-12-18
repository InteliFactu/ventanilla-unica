import { describe, expect, it } from 'vitest'
import { model232File } from '../fixtures/model232File'
import { parse232File } from './parse232File'

describe('parse232File', () => {
  it('reads the declarant, the period and every operation', () => {
    const data = parse232File(Buffer.from(model232File(), 'latin1'))
    expect(data).toMatchObject({
      nif: 'B12345674',
      nombre: 'TEST SL',
      ejercicio: '2025',
      periodo: '0A',
      inicio: '01012025',
      fin: '31122025',
      cnae: '9002',
    })
    expect(data.records).toEqual([
      {
        nif: 'E12345678',
        fj: 'O',
        nombre: 'OTRA ENTIDAD ESPJ',
        vinculacion: 'G',
        provincia: '10',
        tipo: '06',
        ingresoPago: 'P',
        metodo: '1F',
        importe: '12345,67',
      },
      {
        nif: '12345678Z',
        fj: 'F',
        nombre: 'APELLIDO APELLIDO NOMBRE',
        vinculacion: 'A',
        provincia: '10',
        tipo: '05',
        ingresoPago: 'I',
        metodo: '1F',
        importe: '100,00',
      },
    ])
    expect(data.text).toBe(model232File())
  })

  it('refuses another file', () => {
    expect(() => parse232File(Buffer.from('<T111020254T0000>'))).toThrow(
      'Not a modelo 232 file',
    )
  })

  it('refuses a malformed operation', () => {
    const broken = model232File().replace('P1F0000', 'X1F0000')
    expect(() => parse232File(Buffer.from(broken, 'latin1'))).toThrow(
      'malformed operation',
    )
  })
})
