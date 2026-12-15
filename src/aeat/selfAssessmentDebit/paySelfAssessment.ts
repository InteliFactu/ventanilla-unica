import type { CliOptions } from '../../cli/types/CliOptions'
import type { HttpClient } from '../../http/types/HttpClient'
import { isConfirmed } from '../../write/isConfirmed'
import { submitAccountPayment } from '../accountPayment/submitAccountPayment'
import { openAeatSession } from '../session/openAeatSession'
import { fetchDebitSummary } from './fetchDebitSummary'
import { hasMatchingDebit } from './hasMatchingDebit'
import { validateDebitFields } from './validators/validateDebitFields'

export const paySelfAssessment = async (
  client: HttpClient,
  options: CliOptions,
): Promise<unknown> => {
  const fields = validateDebitFields(options)
  await openAeatSession(client)
  const summary = await fetchDebitSummary(client, fields)
  const duplicate = await hasMatchingDebit(client, fields)
  const plan = {
    modelo: fields.idmod,
    ejercicio: fields.idejf,
    periodo: fields.idper,
    importe: fields.idimp,
    nif: fields.idnif,
    titular: summary.fields['idape'],
    accountEnding: fields.idiban.slice(-4),
    button: summary.fields['CONF'],
    duplicate,
  }
  if (duplicate || !isConfirmed(options)) return { executed: false, plan }
  const nrc = await submitAccountPayment(client, summary, fields.idmod)
  return { executed: true, plan, nrc }
}
