import type { HtmlForm } from '../../html/types/HtmlForm'
import type { HttpClient } from '../../http/types/HttpClient'
import { postAccountPaymentForm } from '../accountPayment/fetchers/postAccountPaymentForm'
import { omitFields } from '../accountPayment/mappers/omitFields'
import { parseCertificateHolder } from '../accountPayment/parsers/parseCertificateHolder'
import { debitUrl } from './debitUrl'
import { parseDebitForm } from './parseDebitForm'
import type { DebitFields } from './types/DebitFields'

export const fetchDebitSummary = async (
  client: HttpClient,
  fields: DebitFields,
): Promise<HtmlForm> => {
  const page = await client.request(debitUrl, { defaultCharset: 'iso-8859-15' })
  const holder = parseCertificateHolder(page.text)
  if (page.status !== 200 || !holder || holder.nif !== fields.idnif)
    throw new Error('Only the certificate holder can debit their own account')
  const initial = parseDebitForm(page.text, '1')
  const answer = await postAccountPaymentForm(client, {
    action: debitUrl,
    fields: {
      ...omitFields(initial.fields, ['checkIban', 'idAPO', 'idfra', 'CONF']),
      ...fields,
      idape: holder.nombre,
    },
  })
  const summary = parseDebitForm(answer, '4')
  const expected = {
    ...fields,
    idAPO: '0',
    repetirPago: 'false',
    CONF: 'Firmar y Enviar',
  }
  if (
    !Object.hasOwn(summary.fields, 'conforme') ||
    Object.entries(expected).some(
      ([key, value]) => summary.fields[key] !== value,
    )
  )
    throw new Error(
      'AEAT debit summary differs from request or asks to repeat a payment',
    )
  return summary
}
