import type { CliOptions } from '../../cli/types/CliOptions'
import type { HttpClient } from '../../http/types/HttpClient'
import { isConfirmed } from '../../write/isConfirmed'
import { sendAndSavePdf } from '../selfAssessmentDraft/fetchers/sendAndSavePdf'
import { open232Dialog } from './fetchers/open232Dialog'
import { parse232File } from './parsers/parse232File'

/** File a modelo 232 export through the AEAT web form. Unconfirmed, it stops at the signature dialog. */
export const present232 = async (
  client: HttpClient,
  file: Buffer,
  options: CliOptions,
  holder: string,
): Promise<unknown> => {
  const data = parse232File(file)
  if (data.nif !== holder)
    throw new Error('Modelo 232 does not match the certificate holder')
  const out = options['out']
  const confirm = isConfirmed(options)
  if (confirm && !out)
    throw new Error('Confirmation requires --out for the receipt')
  const { session, dialog, check } = await open232Dialog(client, data)
  const plan = {
    nif: data.nif,
    nombre: data.nombre,
    ejercicio: data.ejercicio,
    periodo: data.periodo,
    records: data.records,
    signer: check.signer,
    onBehalfOf: check.onBehalfOf,
  }
  if (!confirm || !out)
    return { executed: false, plan, stoppedAt: 'Signature dialog' }
  const { ejercicio, periodo } = data
  const receipt = await sendAndSavePdf(
    session,
    dialog,
    { modelo: '232', ejercicio, periodo },
    { outDir: out, pdfName: `232-${ejercicio}-${periodo}.pdf` },
  )
  return { executed: true, plan, ...receipt }
}
