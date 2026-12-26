import { describe, expect, it } from 'vitest'

import { fiscalDataHtml } from '../fixtures/fiscalDataHtml'
import { parseFiscalDataSections } from './parseFiscalDataSections'

describe('parseFiscalDataSections', () => {
  it('reads the header and the rows of each titled table', () => {
    const sections = parseFiscalDataSections(fiscalDataHtml)

    expect(sections.map((section) => section.title)).toEqual([
      'DATOS IDENTIFICATIVOS',
      'INGRESOS IMPUTADOS M347',
    ])
    expect(sections[1]).toEqual({
      title: 'INGRESOS IMPUTADOS M347',
      columns: ['Código', 'NIF', 'Nombre', 'Clave', 'Importe'],
      rows: [
        [
          'TRC0001',
          'B11111111',
          'CLIENTE UNO SL',
          'Adquisiciones de bienes y servicios superiores a 3.005,06 euros.',
          '12.100,00',
        ],
        ['', 'TOTAL', '12.100,00'],
      ],
    })
  })
})
