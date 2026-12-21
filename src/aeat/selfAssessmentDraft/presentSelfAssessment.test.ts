import { describe, expect, it } from 'vitest'

import { misPagosHistoryHtml } from '../accountPayment/fixtures/misPagosHistoryHtml'
import { positivePaymentWindow as positive } from './fixtures/positivePaymentWindow'
import { presentationFakeClient as fakeClient } from './fixtures/presentationFakeClient'
import { presentationTestFile as file } from './fixtures/presentationTestFile'
import { presentationTestNrc as nrc } from './fixtures/presentationTestNrc'
import { sentUuids as sent } from './fixtures/sentUuids'
import { presentSelfAssessment } from './presentSelfAssessment'

describe('presentSelfAssessment', () => {
  it('stops at the signature dialog and files nothing without confirmation', async () => {
    const { client, request } = fakeClient('B12345678')
    const result = await presentSelfAssessment(client, file, false)
    expect(result.executed).toBe(false)
    expect(result.plan).toEqual([
      'resultado -1.109,76, forma de pago A compensar',
      'signed by 00000000T PERSONA DE PRUEBA on behalf of B12345678 EMPRESA DE PRUEBA',
    ])
    expect(sent(request)).toEqual(
      expect.arrayContaining(['val', 'pag', 'fe', 'wsi']),
    )
    expect(sent(request)).not.toContain('chk')
    expect(sent(request)).not.toContain('env')
    expect(sent(request)).not.toContain('onPresenvali')
  })

  it('ticks Conforme, sends once and echoes onPresenvali when confirmed', async () => {
    const { client, request } = fakeClient('B12345678')
    const result = await presentSelfAssessment(client, file, true)
    expect(result.executed).toBe(true)
    expect(sent(request).filter((uuid) => uuid === 'env')).toHaveLength(1)
    const echo = request.mock.calls.find(
      ([, o]) => o?.form?.['cmd_0'] === 'onPresenvali',
    )?.[1]?.form
    expect(echo).toMatchObject({ data_0: '{"":[{"r":"1"}]}' })
    expect(echo).not.toHaveProperty('uuid_0')
    expect(result.receipt?.labels).toContain('Justificante 3030000000000')
    expect(result.receipt?.urls).toContain('/wlpl/x.pdf')
  })

  it('refuses to sign a dialog for another declarant', async () => {
    const { client, request } = fakeClient('A87654321')
    await expect(presentSelfAssessment(client, file, true)).rejects.toThrow(
      'signature dialog is for A87654321',
    )
    expect(sent(request)).not.toContain('env')
  })

  it('keeps the zero-result path free of NRC handling', async () => {
    const { client, request } = fakeClient('B12345678')
    await presentSelfAssessment(client, file, false)
    expect(
      request.mock.calls.some(([, o]) => o?.form?.['cmd_0'] === 'onChange'),
    ).toBe(false)
    await expect(
      presentSelfAssessment(client, file, false, { nrc }),
    ).rejects.toThrow('only applies')
  })

  it('stops a positive result without NRC and refuses to confirm it', async () => {
    const { client, request } = fakeClient('B12345678', positive)
    const dry = await presentSelfAssessment(client, file, false)
    expect(dry.executed).toBe(false)
    expect(dry.plan).toEqual(['resultado 81,20, forma de pago A ingresar'])
    expect(dry.notes.join(' ')).toContain('NRC is needed')
    await expect(presentSelfAssessment(client, file, true)).rejects.toThrow(
      '--nrc',
    )
    expect(sent(request)).not.toContain('fe')
    expect(sent(request)).not.toContain('env')
  })

  it('enters the verified NRC before pressing Firmar y Enviar', async () => {
    const { client, request } = fakeClient('B12345678', positive)
    const result = await presentSelfAssessment(client, file, false, { nrc })
    expect(result.executed).toBe(false)
    const calls = request.mock.calls.map(([, o]) => o?.form)
    const change = calls.findIndex((f) => f?.['cmd_0'] === 'onChange')
    expect(calls[change]).toMatchObject({
      uuid_0: 'nrcw',
      data_0: JSON.stringify({ value: nrc, start: nrc.length }),
    })
    expect(change).toBeGreaterThan(-1)
    expect(change).toBeLessThan(calls.findIndex((f) => f?.['uuid_0'] === 'fe'))
  })

  it('refuses an NRC that is not in MisPagos, or has a bad format', async () => {
    const { client, request } = fakeClient(
      'B12345678',
      positive,
      misPagosHistoryHtml(),
    )
    await expect(
      presentSelfAssessment(client, file, true, { nrc }),
    ).rejects.toThrow('NRC does not match')
    await expect(
      presentSelfAssessment(client, file, true, {
        nrc: '1110000000000XYZ123456',
      }),
    ).rejects.toThrow('Invalid modelo 303 NRC')
    expect(sent(request)).not.toContain('fe')
  })
})
