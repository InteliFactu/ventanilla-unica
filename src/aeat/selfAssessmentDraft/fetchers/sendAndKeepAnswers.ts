import { guardAct } from '../../../write/guardAct'
import { keepAfterAct } from '../../../write/keepAfterAct'
import { prepareOutDir } from '../../../write/prepareOutDir'
import { findWidgetUuid } from '../../taxAddress/parsers/findWidgetUuid'
import { parseTaxAddressReceipt } from '../../taxAddress/parsers/parseTaxAddressReceipt'
import type { DraftFileHeader } from '../types/DraftFileHeader'
import type { DraftSession } from '../types/DraftSession'
import type { SelfAssessmentReceipt } from '../types/SelfAssessmentReceipt'
import { isFilingConfirmed } from '../validators/isFilingConfirmed'
import { writePresentationAnswers } from '../writePresentationAnswers'
import { postDraftEvent } from './postDraftEvent'
import { signAndSend } from './signAndSend'

/**
 * Tick "Conforme", sign and send from the open dialog, keep the raw answers
 * under `outDir`, and read the receipt. Answers that do not prove the filing
 * are kept too, and then throw: the declaration may or may not be filed.
 */
export const sendAndKeepAnswers = async (
  session: DraftSession,
  dialogAnswer: string,
  header: DraftFileHeader,
  outDir?: string,
): Promise<SelfAssessmentReceipt> => {
  await prepareOutDir(outDir)
  const acceptUuid = findWidgetUuid([dialogAnswer], 'btnAceptarEnvio')
  await postDraftEvent(session, {
    cmd: 'onCheck',
    uuid: findWidgetUuid([dialogAnswer], 'chAceptar'),
    data: { '': true },
  })
  const advice = `AEAT: the ${header.modelo} may or may not be filed; check the declarations filed at the sede (\`aeat declaraciones\`, or \`aeat informativas\` for an informative return) before trying again`
  return guardAct(advice, async () => {
    const { answers, problem } = await signAndSend(session, acceptUuid)
    const kept =
      outDir === undefined
        ? {}
        : await keepAfterAct(async () => ({
            answersPath: await writePresentationAnswers(
              outDir,
              header,
              answers,
            ),
          }))
    const text = [...answers].reverse().join('\n').replaceAll('\\/', '/')
    const receipt = parseTaxAddressReceipt(text)
    if (isFilingConfirmed(text, receipt)) return { ...receipt, ...kept }
    const shown = receipt.labels.slice(0, 5).join(' / ')
    throw new Error(
      `${problem ?? `the form answered no justificante, CSV or receipt: ${shown || 'no text'}`}${kept.answersPath === undefined ? '' : `; answers kept in ${kept.answersPath}`}`,
    )
  })
}
