import { htmlToText } from '../../html/htmlToText'
import type { HttpClient } from '../../http/types/HttpClient'
import { guardAct } from '../../write/guardAct'
import { keepAfterAct } from '../../write/keepAfterAct'
import { prepareOutDir } from '../../write/prepareOutDir'
import type { WriteResult } from '../../write/types/WriteResult'
import { writeNewFile } from '../../write/writeNewFile'
import { confirmFiling } from '../documentFiling/validators/confirmFiling'
import { fetchDeferralForm } from './fetchers/fetchDeferralForm'
import { postDeferralRequest } from './fetchers/postDeferralRequest'
import { aeatDeferralPlan } from './mappers/aeatDeferralPlan'
import { deferralRequestFields } from './mappers/deferralRequestFields'
import { parseDeferralForm } from './parsers/parseDeferralForm'
import type { AeatDeferralReceipt } from './types/AeatDeferralReceipt'
import type { AeatDeferralRequest } from './types/AeatDeferralRequest'

/**
 * `aeat solicitar-aplazamiento`: ask the AEAT to defer one debt with a
 * guarantee exemption, monthly instalments and direct debit to the account it
 * already holds. Without `confirmed` it opens the form and stops at the data
 * screen, which registers nothing; confirmed, it signs and sends the request.
 */
export const requestAeatDeferral = async (
  client: HttpClient,
  request: AeatDeferralRequest,
  confirmed: boolean,
  outDir?: string,
): Promise<WriteResult<AeatDeferralReceipt>> => {
  const action = `request AEAT deferral of ${request.deuda} for ${request.nif}`
  const form = parseDeferralForm(await fetchDeferralForm(client))
  if (form.hidden['nifdeudor'] !== request.nif)
    throw new Error(
      `AEAT: the deferral form is for ${form.hidden['nifdeudor'] ?? '?'}, not ${request.nif}`,
    )
  if (!/^ES\d{22}$/.test(form.ownIban))
    throw new Error('AEAT: the form offers no own account for direct debit')
  const plan = aeatDeferralPlan(form, request)
  if (!confirmed) return { action, executed: false, plan, notes: [] }
  await prepareOutDir(outDir)
  const advice =
    'AEAT: the deferral may or may not be requested; check "Mis Expedientes" at the sede before requesting it again'
  const answer = await guardAct(advice, async () =>
    postDeferralRequest(client, deferralRequestFields(form, request)),
  )
  const kept =
    outDir === undefined
      ? {}
      : await keepAfterAct(async () => ({
          answerPath: await writeNewFile(
            outDir,
            `aeat-aplazamiento-${request.deuda}.html`,
            answer,
          ),
        }))
  const { csv, registro } = confirmFiling(answer, advice, kept.answerPath)
  const text = htmlToText(answer).slice(0, 4000)
  const receipt = { csv, registro, text, ...kept }
  return { action, executed: true, plan, receipt, notes: [] }
}
