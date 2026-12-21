import { describe, expect, it } from 'vitest'

import { deferrablePaymentWindow as deferrable } from './fixtures/deferrablePaymentWindow'
import { paidHistoryHtml } from './fixtures/paidHistoryHtml'
import { presentationFakeClient as fakeClient } from './fixtures/presentationFakeClient'
import { presentationTestFile as file } from './fixtures/presentationTestFile'
import { presentationTestNrc as nrc } from './fixtures/presentationTestNrc'
import { sentUuids as sent } from './fixtures/sentUuids'
import { presentSelfAssessment } from './presentSelfAssessment'

describe('presentSelfAssessment with a deferral', () => {
  it('files a positive result as a debt recognition with a deferral request', async () => {
    const { client, request } = fakeClient(
      'B12345678',
      deferrable,
      paidHistoryHtml(),
      'A',
    )
    const dry = await presentSelfAssessment(client, file, false, {
      deferral: true,
    })
    expect(dry.executed).toBe(false)
    expect(dry.plan[0]).toBe(
      'resultado 81,20, forma de pago Reconocimiento de deuda con solicitud de aplazamiento',
    )
    const calls = request.mock.calls.map(([, o]) => o?.form)
    const select = calls.findIndex((f) => f?.['cmd_0'] === 'onSelect')
    expect(calls[select]).toMatchObject({
      uuid_0: 'fdp',
      data_0: JSON.stringify({ items: ['cap'], reference: 'cap' }),
    })
    expect(select).toBeLessThan(calls.findIndex((f) => f?.['uuid_0'] === 'fe'))
    expect(sent(request)).not.toContain('env')
    const filed = await presentSelfAssessment(client, file, true, {
      deferral: true,
    })
    expect(filed.executed).toBe(true)
  })

  it('refuses a deferral the form did not sign as type A, or with an NRC', async () => {
    const { client, request } = fakeClient('B12345678', deferrable)
    await expect(
      presentSelfAssessment(client, file, true, { deferral: true }),
    ).rejects.toThrow('declaration type I, not A')
    await expect(
      presentSelfAssessment(client, file, true, { deferral: true, nrc }),
    ).rejects.toThrow('exclude each other')
    await expect(
      presentSelfAssessment(fakeClient('B12345678').client, file, true, {
        deferral: true,
      }),
    ).rejects.toThrow('only applies to a result "A ingresar"')
    expect(sent(request)).not.toContain('env')
  })
})
