import { describe, expect, it } from 'vitest'
import { buildModel111File } from './buildModel111File'

const options = {
  nif: 'B12345674',
  nombre: 'Example SL',
  ejercicio: '2025',
  periodo: '4T',
  trabajo: '1/100,00/10,00',
  actividades: '1/200,00/30,00',
}
describe('modelo 111 BOE', () => {
  it('places page 01 inside the AUX envelope', () => {
    const file = buildModel111File(options)
    expect(file).toHaveLength(1346)
    expect(file.slice(328, 350)).toBe('<T11101000> IB12345674')
    expect(file.slice(848, 879)).toBe('00000000000004000' + ' '.repeat(14))
    expect(file.endsWith('</T11101000></T111020254T0000>')).toBe(true)
  })
  it('nets previous payments at positions 504-520', () => {
    const file = buildModel111File({
      ...options,
      complementaria: '1110000000001',
      anterior: '10,00',
    })
    expect(file.slice(814, 879)).toBe(
      '000000000000040000000000000000100000000000000003000X1110000000001',
    )
  })
  it.each([
    { periodo: '5T' },
    { anterior: '0,00' },
    { trabajo: '0/10,00/0,00' },
    { actividades: '1/5/1' },
    { nombre: '' },
    { complementaria: '1110000000001', anterior: '40,00' },
  ])('rejects %o', (change) => {
    expect(() => buildModel111File({ ...options, ...change })).toThrow()
  })
})
