import type { HttpClient } from '../../http/types/HttpClient'
import { prepareOutDir } from '../../write/prepareOutDir'
import type { WriteResult } from '../../write/types/WriteResult'
import { openAeatSession } from '../session/openAeatSession'
import { locateWithdrawal } from './locateWithdrawal'
import { mapWithdrawalPlan } from './mappers/mapWithdrawalPlan'
import { sendWithdrawal } from './sendWithdrawal'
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
  const location = await locateWithdrawal(client, query)
  const { page } = location
  const action = `aeat baja-informativa ${query.modelo} ${query.ejercicio} ${query.nif} ${query.justificante}`
  const plan = mapWithdrawalPlan(page)
  if (!context.confirmed)
    return {
      action,
      executed: false,
      plan,
      notes: ['Read only; nothing is withdrawn without --confirmar si.'],
    }
  await prepareOutDir(context.outDir)
  return {
    action,
    executed: true,
    plan,
    receipt: await sendWithdrawal(client, query, location, context.outDir),
    notes: [`Signed as ${page.signerNif} ${page.signerNombre}.`],
  }
}
