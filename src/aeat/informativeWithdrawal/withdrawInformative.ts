import type { HttpClient } from '../../http/types/HttpClient'
import type { WriteResult } from '../../write/types/WriteResult'
import { fetchInformativeDetail } from '../informatives/fetchers/fetchInformativeDetail'
import { openAeatSession } from '../session/openAeatSession'
import { postWithdrawal } from './fetchers/postWithdrawal'
import { locateWithdrawal } from './locateWithdrawal'
import { mapWithdrawalPlan } from './mappers/mapWithdrawalPlan'
import { withWithdrawalSignature } from './mappers/withWithdrawalSignature'
import { parseExpedienteEstado } from './parsers/parseExpedienteEstado'
import { parseWithdrawalAlerts } from './parsers/parseWithdrawalAlerts'
import { saveWithdrawalReceipt } from './saveWithdrawalReceipt'
import type { WithdrawalContext } from './types/WithdrawalContext'
import type { WithdrawalQuery } from './types/WithdrawalQuery'
import type { WithdrawalReceipt } from './types/WithdrawalReceipt'

/**
 * `aeat baja-informativa`: the "Baja de declaración por Sustitución" of
 * "Consulta y bajas de declaraciones" (SCGI-DTRA, DDII-INTE). The plan reads
 * the filing list, the expediente detail and the baja confirmation page,
 * which only display the declaration. Confirmed, it posts the signing form
 * back with the firma básica fields, only after that page proved to name
 * exactly the requested modelo, ejercicio, NIF and justificante.
 */
export const withdrawInformative = async (
  client: HttpClient,
  query: WithdrawalQuery,
  context: WithdrawalContext,
): Promise<WriteResult<WithdrawalReceipt>> => {
  await openAeatSession(client)
  const { filing, bajaUrl, page } = await locateWithdrawal(client, query)
  const action = `aeat baja-informativa ${query.modelo} ${query.ejercicio} ${query.nif} ${query.justificante}`
  const plan = mapWithdrawalPlan(page)
  if (!context.confirmed)
    return {
      action,
      executed: false,
      plan,
      notes: ['Read only; nothing is withdrawn without --confirmar si.'],
    }
  const answer = await postWithdrawal(
    client,
    bajaUrl,
    withWithdrawalSignature(page),
  )
  const alerts = parseWithdrawalAlerts(answer)
  if (alerts !== '') throw new Error(`AEAT refused the baja: ${alerts}`)
  const after = parseExpedienteEstado(
    await fetchInformativeDetail(client, query.nif, filing.expediente),
  )
  return {
    action,
    executed: true,
    plan,
    receipt: {
      estadoBefore: page.estado,
      estadoAfter: after,
      ...(await saveWithdrawalReceipt(client, query, answer, context.outDir)),
    },
    notes: [`Signed as ${page.signerNif} ${page.signerNombre}.`],
  }
}
