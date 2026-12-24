import type { CertificateIdentity } from '../certificate/types/CertificateIdentity'
import { parseIriaSurveys } from './parsers/parseIriaSurveys'
import { parseIriaUnit } from './parsers/parseIriaUnit'
import { iriaUrls } from './session/iriaUrls'
import { openIriaSession } from './session/openIriaSession'
import type { IriaSurveysResult } from './types/IriaSurveysResult'

/**
 * `ine encuestas`: the surveys assigned to the IRIA account of the
 * certificate's NIF. With more than one survey IRIA lands on the survey list;
 * with only one it opens that survey's questionnaires directly, and the list
 * comes back empty with a note. Any other page is an error.
 */
export const readIriaSurveys = async (
  identity: CertificateIdentity,
): Promise<IriaSurveysResult> => {
  const { page } = await openIriaSession(identity)
  const encuestas = parseIriaSurveys(page.text)
  const unidad = parseIriaUnit(page.text)
  if (
    encuestas.length === 0 &&
    unidad === undefined &&
    !page.url.startsWith(iriaUrls.questionnaires)
  )
    throw new Error(
      `IRIA: ${page.url} is neither the survey list nor a survey; the login may have failed`,
    )
  const notes =
    encuestas.length === 0
      ? [
          'IRIA opened a single survey directly; its questionnaires are on the web',
        ]
      : []
  return {
    unidad,
    encuestas,
    pagina: page.url,
    notes,
  }
}
