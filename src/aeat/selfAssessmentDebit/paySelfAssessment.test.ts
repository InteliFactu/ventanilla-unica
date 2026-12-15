import { describe, expect, it, vi } from 'vitest'
import type { HttpClient } from '../../http/types/HttpClient'
import { accountPaymentAnswer } from '../accountPayment/fixtures/accountPaymentAnswer'
import { accountPaymentFixture } from '../accountPayment/fixtures/accountPaymentFixture'
import { misPagosHistoryHtml } from '../accountPayment/fixtures/misPagosHistoryHtml'
import { paySelfAssessment } from './paySelfAssessment'

const { iban, nif } = accountPaymentFixture
const options = {
  nif,
  iban,
  modelo: '111',
  ejercicio: '2025',
  periodo: '4T',
  importe: '50,00',
}
const form = (fields: Record<string, string>): string =>
  `<input name="nifCert" value="${nif}"><input name="nomCert" value="TEST"><form>` +
  Object.entries({ mov: '01', idcodOpe: '001', ...fields })
    .map(([name, value]) => `<input name="${name}" value="${value}">`)
    .join('') +
  '</form>'
const summary = form({
  fAccion: '4',
  idmod: '111',
  idejf: '2025',
  idper: '4T',
  idimp: '50,00',
  idiban: iban,
  idnif: nif,
  idAPO: '0',
  repetirPago: 'false',
  conforme: '',
  CONF: 'Firmar y Enviar',
})
const fake = (step = summary, history = misPagosHistoryHtml()) => {
  const request = vi.fn<HttpClient['request']>()
  for (const page of [
    'session',
    form({ fAccion: '1' }),
    step,
    history,
    '<input name="nrc" value="1110000000000XYZ123456">',
  ])
    request.mockResolvedValueOnce(accountPaymentAnswer(page))
  return { request, cookie: () => undefined }
}

describe('self-assessment debit', () => {
  it('stops after the summary and history by default', async () => {
    const client = fake()
    await expect(paySelfAssessment(client, options)).resolves.toMatchObject({
      executed: false,
      plan: { duplicate: false },
    })
    expect(client.request).toHaveBeenCalledTimes(4)
    expect(client.request.mock.calls[2]?.[1]?.body).toContain('fAccion=1')
  })
  it('submits exactly once after confirmation', async () => {
    const client = fake()
    await expect(
      paySelfAssessment(client, { ...options, confirmar: 'si' }),
    ).resolves.toMatchObject({ executed: true, nrc: '1110000000000XYZ123456' })
    expect(client.request).toHaveBeenCalledTimes(5)
  })
  it('blocks a different amount', async () => {
    const client = fake(summary.replace('50,00', '51,00'))
    await expect(
      paySelfAssessment(client, { ...options, confirmar: 'si' }),
    ).rejects.toThrow(/differs/)
    expect(client.request).toHaveBeenCalledTimes(3)
  })
  it('blocks an existing payment', async () => {
    const history = misPagosHistoryHtml()
      .replace('Liquidación', 'Autoliquidación')
      .replace('>010<', '>111/2025/4T<')
      .replace('3,00', '50,00')
    const client = fake(summary, history)
    await expect(
      paySelfAssessment(client, { ...options, confirmar: 'si' }),
    ).resolves.toMatchObject({ executed: false, plan: { duplicate: true } })
    expect(client.request).toHaveBeenCalledTimes(4)
  })
  it('accepts a modelo 303 debit', async () => {
    const client = fake(summary.replaceAll('111', '303'))
    await expect(
      paySelfAssessment(client, { ...options, modelo: '303' }),
    ).resolves.toMatchObject({
      executed: false,
      plan: { modelo: '303', duplicate: false },
    })
  })
  it('refuses other models', async () => {
    await expect(
      paySelfAssessment(fake(), { ...options, modelo: '115' }),
    ).rejects.toThrow('modelo 111 or 303')
  })
})
