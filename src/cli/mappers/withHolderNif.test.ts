import { describe, expect, it } from 'vitest'

import { buildTestIdentity } from '../../signing/fixtures/buildTestIdentity'
import type { Command } from '../types/Command'
import { withHolderNif } from './withHolderNif'

const serialNumberOid = '2.5.4.5'

const command = (nifFromCertificate?: true): Command => ({
  portal: 'aeat',
  action: 'deudas',
  description: 'desc',
  options: ['nif'],
  nifFromCertificate,
  run: async () => Promise.resolve(null),
})

describe('withHolderNif', () => {
  const identity = buildTestIdentity('IDCES-00000001R', serialNumberOid)

  it('fills --nif from the certificate when the command takes its holder', () => {
    expect(withHolderNif(command(true), {}, identity)).toEqual({
      nif: '00000001R',
    })
  })

  it('keeps a --nif the command line named', () => {
    expect(
      withHolderNif(command(true), { nif: 'B00000000' }, identity),
    ).toEqual({ nif: 'B00000000' })
  })

  it('refuses a --nif other than the holder on a holder-only command', () => {
    const holderOnly: Command = { ...command(true), holderOnly: true }
    expect(() =>
      withHolderNif(holderOnly, { nif: 'B00000000' }, identity),
    ).toThrow(/holder \(00000001R\), not for --nif B00000000/)
    expect(() =>
      withHolderNif(holderOnly, { nif: 'B00000000' }, buildTestIdentity()),
    ).toThrow(/names no NIF/)
    expect(withHolderNif(holderOnly, { nif: '1-r' }, identity)).toEqual({
      nif: '00000001R',
    })
  })

  it('leaves --nif empty on a command without the default', () => {
    expect(withHolderNif(command(), {}, identity)).toEqual({})
  })

  it('leaves --nif empty when the certificate names no NIF', () => {
    expect(withHolderNif(command(true), {}, buildTestIdentity())).toEqual({})
  })
})
