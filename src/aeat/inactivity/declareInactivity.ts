import type { HttpClient } from '../../http/types/HttpClient'
import { prepareOutDir } from '../../write/prepareOutDir'
import type { WriteResult } from '../../write/types/WriteResult'
import { openAeatSession } from '../session/openAeatSession'
import { openM036Form } from '../taxAddress/openM036Form'
import { pressM036Validation } from '../taxAddress/pressM036Validation'
import { saveFiledM036 } from '../taxAddress/saveFiledM036'
import { submitM036 } from '../taxAddress/submitM036'
import type { TaxAddressReceipt } from '../taxAddress/types/TaxAddressReceipt'
import { fillInactivity } from './fillInactivity'
import { planInactivity } from './planInactivity'
import type { InactivityRequest } from './types/InactivityRequest'
import { inactivityProblems } from './validators/inactivityProblems'

/**
 * `aeat inactividad`: plan a modelo 036 for an inactive entity offline; with `validate`
 * fill it and press "Validar declaración" at the AEAT, filing nothing; only
 * with `confirm` sign and file it.
 */
export const declareInactivity = async (
  client: HttpClient,
  request: InactivityRequest,
): Promise<WriteResult<TaxAddressReceipt>> => {
  const action = `file AEAT modelo 036: inactividad of ${request.nif} from ${request.fecha}`
  const plan = planInactivity(request)
  const problems = inactivityProblems(request)
  const live = request.validate || request.confirm
  if (!live || problems.length > 0)
    return { action, executed: false, plan, notes: problems }
  if (request.confirm) await prepareOutDir(request.out)
  await openAeatSession(client)
  const session = await openM036Form(client, request.nif)
  await fillInactivity(session, request)
  await pressM036Validation(session)
  if (!request.confirm)
    return {
      action,
      executed: false,
      plan,
      notes: ['validated at the AEAT without errors; nothing was filed'],
    }
  const receipt = await saveFiledM036(
    client,
    request.nif,
    await submitM036(session),
    request.out,
  )
  return { action, executed: true, plan, receipt, notes: [] }
}
