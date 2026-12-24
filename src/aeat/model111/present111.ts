import type { CliOptions } from '../../cli/types/CliOptions'
import type { HttpClient } from '../../http/types/HttpClient'
import { isConfirmed } from '../../write/isConfirmed'
import { sendAndSavePdf } from '../selfAssessmentDraft/fetchers/sendAndSavePdf'
import { open111Dialog } from './fetchers/open111Dialog'
import { open111Payment } from './fetchers/open111Payment'
import { plan111 } from './mappers/plan111'
import { parse111File } from './parsers/parse111File'
import { validate111Nrc } from './validators/validate111Nrc'
import { validate111Payment } from './validators/validate111Payment'

import { verify111Export } from './validators/verify111Export'

export const present111 = async (
  client: HttpClient,
  file: Buffer,
  options: CliOptions,
  [holder, signer]: readonly [string, string],
): Promise<unknown> => {
  const data = parse111File(file)
  if (data.nif !== holder)
    throw new Error('Modelo 111 does not match the certificate holder')
  const nrc = options['nrc']
  const out = options['out']
  const confirm = isConfirmed(options)
  if (confirm && (!nrc || !out))
    throw new Error('Confirmation requires an NRC and an output directory')
  if (nrc !== undefined && !/^111[A-Z0-9]{19}$/.test(nrc))
    throw new Error('Invalid modelo 111 NRC')
  const open = await open111Payment(client, data)
  validate111Payment(open.payment, data.result)
  await verify111Export(open, data.page)
  const plan = plan111(data, signer)
  if (!nrc)
    return {
      executed: false,
      plan,
      stoppedAt: 'Formalizar Ingreso/Devolución',
      reason: 'No NRC supplied. Signer from certificate only.',
    }
  await validate111Nrc(client, data, nrc)
  const [dialog, check] = await open111Dialog(open, data, nrc)
  const verified = {
    ...plan,
    signer: check.signer,
    onBehalfOf: check.onBehalfOf,
  }
  if (!confirm || !out)
    return { executed: false, plan: verified, stoppedAt: 'Signature dialog' }
  const receipt = await sendAndSavePdf(open.session, dialog, data, {
    outDir: out,
    pdfName: `111-${data.ejercicio}-${data.periodo}.pdf`,
  })
  return { executed: true, plan: verified, ...receipt }
}
