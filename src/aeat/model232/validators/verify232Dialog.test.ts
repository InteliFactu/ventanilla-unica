import { describe, expect, it } from 'vitest'
import { model232File } from '../fixtures/model232File'
import { parse232File } from '../parsers/parse232File'
import { verify232Dialog } from './verify232Dialog'

describe('verify232Dialog', () => {
  const data = parse232File(Buffer.from(model232File(), 'latin1'))
  const check = {
    resultado: '',
    formaDePago: '',
    signer: 'B12345674 TEST SL',
    onBehalfOf: 'B12345674 TEST SL',
    signedText: model232File().replaceAll('</', '<\\/'),
  }

  it('accepts the file signed for its declarant', () => {
    expect(() => {
      verify232Dialog(check, data)
    }).not.toThrow()
  })

  it('refuses another declarant or another text', () => {
    expect(() => {
      verify232Dialog({ ...check, onBehalfOf: 'B00000000 OTHER' }, data)
    }).toThrow('not for the modelo 232 declarant')
    expect(() => {
      verify232Dialog({ ...check, signedText: 'x' }, data)
    }).toThrow('differs from the modelo 232 file')
  })
})
