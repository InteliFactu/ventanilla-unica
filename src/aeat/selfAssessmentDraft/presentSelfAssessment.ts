import type { HttpClient } from '../../http/types/HttpClient'
import type { WriteResult } from '../../write/types/WriteResult'
import { fillPaymentWindow } from './fetchers/fillPaymentWindow'
import { importAndPressValidar } from './fetchers/importAndPressValidar'
import { openPaymentWindow } from './fetchers/openPaymentWindow'
import { openPresentationForm } from './fetchers/openPresentationForm'
import { openSignatureDialog } from './fetchers/openSignatureDialog'
import { sendAndKeepAnswers } from './fetchers/sendAndKeepAnswers'
import { checkedPresentationPlan } from './mappers/checkedPresentationPlan'
import { nrcNeededResult } from './mappers/nrcNeededResult'
import { parseDraftFileHeader } from './parsers/parseDraftFileHeader'
import { parseDraftFileHolder } from './parsers/parseDraftFileHolder'
import { parsePresentationCheck } from './parsers/parsePresentationCheck'
import type { PresentOptions } from './types/PresentOptions'
import type { SelfAssessmentReceipt } from './types/SelfAssessmentReceipt'
import { validateNrcFormat } from './validators/validateNrcFormat'
import { validatePaymentChoice } from './validators/validatePaymentChoice'

/**
 * `aeat presentar-autoliquidacion`: import and validate a 303 file in the
 * holder's presentation form and walk it to the "Diálogo Firma", filing
 * nothing; only with `confirm` tick "Conforme" and sign and send it. With
 * `deferral` a positive result is filed as a debt recognition with a deferral
 * request instead of being paid.
 */
export const presentSelfAssessment = async (
  client: HttpClient,
  file: Buffer,
  confirm: boolean,
  { outDir, nrc, deferral = false }: PresentOptions = {},
): Promise<WriteResult<SelfAssessmentReceipt>> => {
  const header = parseDraftFileHeader(file)
  if (header.modelo !== '303')
    throw new Error(`only the 303 is supported, the file is a ${header.modelo}`)
  validateNrcFormat(nrc)
  validatePaymentChoice(nrc, deferral)
  const holder = parseDraftFileHolder(file)
  const action = `file AEAT modelo 303 ${header.ejercicio}${header.periodo} of ${holder.nif} ${holder.nombre}`
  const open = await openPresentationForm(client, header, holder)
  const validation = await importAndPressValidar(open, file)
  const notes = validation.notices.map(
    (n) => `${n.kind} ${n.code} ${n.description}`,
  )
  if (!validation.passed) return { action, executed: false, plan: [], notes }
  const paymentAnswer = await openPaymentWindow(open.session, open.html)
  const payment = parsePresentationCheck(paymentAnswer, '')
  if (!deferral && payment.formaDePago === 'A ingresar' && nrc === undefined)
    return nrcNeededResult(action, payment.resultado, notes, confirm)
  await fillPaymentWindow({
    client,
    session: open.session,
    header,
    paymentAnswer,
    nrc,
    deferral,
  })
  const dialog = await openSignatureDialog(open.session, paymentAnswer)
  const check = parsePresentationCheck(
    dialog.paymentAnswer,
    dialog.dialogAnswer,
  )
  const plan = checkedPresentationPlan(check, holder, deferral)
  if (!confirm) return { action, executed: false, plan, notes }
  const receipt = await sendAndKeepAnswers(
    open.session,
    dialog.dialogAnswer,
    header,
    outDir,
  )
  return { action, executed: true, plan, receipt, notes }
}
