import { keepAfterAct } from '../write/keepAfterAct'
import type { DgsfpReceipt } from './types/DgsfpReceipt'
import type { DgsfpRegisterAnswer } from './types/DgsfpRegisterAnswer'
import { writeNamedPdf } from './writers/writeNamedPdf'

/** The receipt of a filing and, with `--out`, the justificante and the signed request document saved beside it. The complaint is already filed, so a failed save is only reported. */
export const saveComplaintReceipt = async (
  answer: DgsfpRegisterAnswer,
  outDir: string | undefined,
): Promise<DgsfpReceipt> => {
  const receipt = {
    registryNumber: answer.numRegistro,
    registeredAt: answer.fechaRegistro,
    csv: answer.csv,
  }
  if (outDir === undefined) return receipt
  const saved = async (
    base64: string | undefined,
    name: string | undefined,
    fallback: string,
  ): Promise<string | undefined> =>
    base64 ? writeNamedPdf(outDir, name, fallback, base64) : undefined
  const solicitud = await keepAfterAct(async () => ({
    solicitud: await saved(
      answer.documentoSolicitudB64,
      answer.nombreDocumentoSolicitud,
      `solicitud-${answer.numRegistro}.pdf`,
    ),
  }))
  const justificante = await keepAfterAct(async () => ({
    justificante: await saved(
      answer.justificanteRegistroB64,
      answer.nombreJustificante,
      `justificante-${answer.numRegistro}.pdf`,
    ),
  }))
  return { ...receipt, ...solicitud, ...justificante }
}
