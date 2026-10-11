import { describe, expect, it } from 'vitest'

import { subjectNifs } from './subjectNifs'

describe('subjectNifs', () => {
  it('reads the holder and the represented entity', () => {
    expect(
      subjectNifs(
        'serialNumber=IDCES-00000000T\nGN=ANA\norganizationIdentifier=VATES-E00000059\nO=EJEMPLO HOSTELERIA E.S.P.J.',
      ),
    ).toEqual(['00000000T', 'E00000059'])
  })

  it('reads a natural person alone', () => {
    expect(subjectNifs('C=ES\nserialNumber=IDCES-12345678Z\nCN=X')).toEqual([
      '12345678Z',
    ])
  })
})
