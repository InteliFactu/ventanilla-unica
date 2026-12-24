import type { CliOptions } from '../../cli/types/CliOptions'
import type { HttpClient } from '../../http/types/HttpClient'
import { isConfirmed } from '../../write/isConfirmed'
import type { WriteResult } from '../../write/types/WriteResult'
import { fetchDraftPdf } from '../selfAssessmentDraft/fetchers/fetchDraftPdf'
import { sendAndSavePdf } from '../selfAssessmentDraft/fetchers/sendAndSavePdf'
import { noticesHaveNoError } from '../selfAssessmentDraft/mappers/noticesHaveNoError'
import { presentationPlan } from '../selfAssessmentDraft/mappers/presentationPlan'
import { parsePresentationCheck } from '../selfAssessmentDraft/parsers/parsePresentationCheck'
import type { SavedReceipt } from '../selfAssessmentDraft/types/SavedReceipt'
import { writeDraftPdf } from '../selfAssessmentDraft/writeDraftPdf'
import { findWidgetUuid } from '../taxAddress/parsers/findWidgetUuid'
import { import200File } from './fetchers/import200File'
import { open200Dialog } from './fetchers/open200Dialog'
import { parse200File } from './parsers/parse200File'
import { verify200Dialog } from './validators/verify200Dialog'

/** File a zero-result modelo 200 of 2025 from its `.200` file. Unconfirmed, it stops at the signature dialog. */
export const present200 = async (
  client: HttpClient,
  file: Buffer,
  options: CliOptions,
  holder: string,
): Promise<WriteResult<SavedReceipt>> => {
  const data = parse200File(file)
  if (data.nif !== holder)
    throw new Error('Modelo 200 does not match the certificate holder')
  const out = options['out']
  const confirm = isConfirmed(options)
  if (confirm && !out)
    throw new Error('Confirmation requires --out for the receipt')
  const action = `file AEAT modelo 200 ${data.header.ejercicio} of ${data.nif} ${data.nombre}`
  const form = await import200File(client, data.bytes)
  const notes = form.notices.map((n) => `${n.kind} ${n.code} ${n.description}`)
  if (!noticesHaveNoError(form.notices))
    return { action, executed: false, plan: [], notes }
  if (out) {
    const preview = findWidgetUuid([form.form], 'btVistaPrevia')
    const pdf = await fetchDraftPdf(form.session, preview)
    notes.push(`draft saved to ${await writeDraftPdf(out, data.header, pdf)}`)
  }
  const dialog = await open200Dialog(form)
  const check = parsePresentationCheck(
    dialog.paymentAnswer,
    dialog.dialogAnswer,
  )
  verify200Dialog(check, data)
  const plan = presentationPlan({ ...check, formaDePago: 'Resultado cero' })
  if (!confirm || !out) return { action, executed: false, plan, notes }
  const { session } = form
  const receipt = await sendAndSavePdf(
    session,
    dialog.dialogAnswer,
    data.header,
    {
      outDir: out,
      pdfName: `200-${data.header.ejercicio}-justificante.pdf`,
    },
  )
  return { action, executed: true, plan, receipt, notes }
}
