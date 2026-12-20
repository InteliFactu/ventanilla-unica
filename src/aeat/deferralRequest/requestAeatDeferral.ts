import { htmlToText } from '../../html/htmlToText'
import type { HttpClient } from '../../http/types/HttpClient'
import type { WriteResult } from '../../write/types/WriteResult'
import { fetchDeferralForm } from './fetchers/fetchDeferralForm'
import { postDeferralRequest } from './fetchers/postDeferralRequest'
import { writeDeferralAnswer } from './fetchers/writeDeferralAnswer'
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
  const answer = await postDeferralRequest(
    client,
    deferralRequestFields(form, request),
  )
  const answerPath =
    outDir === undefined
      ? undefined
      : await writeDeferralAnswer(outDir, request.deuda, answer)
  const receipt = { text: htmlToText(answer).slice(0, 4000), answerPath }
  return { action, executed: true, plan, receipt, notes: [] }
}
