import { describe, expect, it } from 'vitest'

import { subjectHolderNif } from './subjectHolderNif'

describe('subjectHolderNif', () => {
  it('acts for the represented entity on a representative certificate', () => {
    expect(
      subjectHolderNif(
        'serialNumber=IDCES-00000003A\nGN=CHRISTIAN\norganizationIdentifier=VATES-E00000059\nO=AJN HOSTELERIA E.S.P.J.',
      ),
    ).toBe('E00000059')
  })

  it('acts for the natural person on a personal certificate', () => {
    expect(subjectHolderNif('C=ES\nserialNumber=IDCES-00000001R\nCN=X')).toBe(
      '00000001R',
    )
  })

  it('names no NIF when the subject carries none', () => {
    expect(subjectHolderNif('CN=VENTANILLA UNICA TEST')).toBeUndefined()
  })
})
