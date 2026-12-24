import { describe, expect, it } from 'vitest'

import { buildClassicPdf } from '../fixtures/buildClassicPdf'
import { testPdfBodies } from '../fixtures/testPdfBodies'
import { pdfDictGet } from '../objects/pdfDictGet'
import { resolvePdfValue } from '../objects/resolvePdfValue'
import { readPdfDocument } from '../parsers/readPdfDocument'
import { selectCatalog } from './selectCatalog'
import { selectFieldByName } from './selectFieldByName'

const find = (title: string, name: string): number | undefined => {
  const doc = readPdfDocument(
    buildClassicPdf([
      '<< /Type /Catalog /Pages 2 0 R /AcroForm << /Fields [4 0 R 5 0 R] >> >>',
      ...testPdfBodies.slice(1),
      '<< /FT /Sig /T (Otra) >>',
      `<< /FT /Sig /T ${title} >>`,
    ]),
  )
  const form = resolvePdfValue(
    doc,
    pdfDictGet(selectCatalog(doc).dict, 'AcroForm'),
  )
  return selectFieldByName(doc, form?.kind === 'dict' ? form : undefined, name)
    ?.ref.num
}

describe('selectFieldByName', () => {
  it.each([
    ['(Firma t\u00e9cnico)', 'Firma técnico'],
    ['<4669726d612074e9636e69636f>', 'Firma técnico'],
    ['<FEFF004600690072006D0061>', 'Firma'],
    ['(Firma)', 'Firma'],
  ])('finds the field named %j', (title, name) => {
    expect(find(title, name)).toBe(5)
  })

  it('finds nothing under another name', () => {
    expect(find('(Firma)', 'firma')).toBeUndefined()
  })
})
