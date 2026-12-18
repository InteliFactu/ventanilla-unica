import { mkdir } from 'node:fs/promises'
import type { CliOptions } from '../../cli/types/CliOptions'
import type { HttpClient } from '../../http/types/HttpClient'
import { isConfirmed } from '../../write/isConfirmed'
import { open232Dialog } from './fetchers/open232Dialog'
import { save232Receipt } from './fetchers/save232Receipt'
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
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- explicit CLI output directory
  await mkdir(out, { recursive: true, mode: 0o700 })
  const receipt = await save232Receipt(session, dialog, data, out).catch(
    (error: unknown) => {
      throw new Error(
        'Filing may have succeeded. Check aeat informativas and the saved answers before retrying.',
        { cause: error },
      )
    },
  )
  return { executed: true, plan, ...receipt }
}
