import type { CertificateIdentity } from '../../certificate/types/CertificateIdentity'
import type { HttpClient } from '../../http/types/HttpClient'
import type { HttpResponse } from '../../http/types/HttpResponse'
import { guardAct } from '../../write/guardAct'
import { keepAfterAct } from '../../write/keepAfterAct'
import { advanceCarpetaPage } from './fetchers/advanceCarpetaPage'
import { fetchDraftPreview } from './fetchers/fetchDraftPreview'
import { postCarpetaSignature } from './fetchers/postCarpetaSignature'
import { signCarpetaHash } from './mappers/signCarpetaHash'
import { readCarpetaFilingError } from './parsers/readCarpetaFilingError'
import { readCarpetaForm } from './parsers/readCarpetaForm'
import { readCarpetaRegistration } from './parsers/readCarpetaRegistration'
import { selectSigningConfirmation } from './selectors/selectSigningConfirmation'
import { writeCarpetaEvidence } from './writers/writeCarpetaEvidence'

/** Sign a live, prepared application in its own authenticated session, exactly once. Only a registration number proves the filing; without one, and without the sede's own error, `registered` is `'unknown'`. */
export const submitCarpetaApplication = async (
  client: HttpClient,
  identity: CertificateIdentity,
  page: HttpResponse,
  outDir: string,
): Promise<unknown> => {
  const form = readCarpetaForm(page.text, page.url, 'f_solicitud')
  const draft = form.fields['f_solicitud:rue'] ?? ''
  const sha256 = await fetchDraftPreview(client, draft, outDir)
  await writeCarpetaEvidence(outDir, `${draft}-before-signing.html`, page.text)
  const prepared = await advanceCarpetaPage(client, page, {
    form: 'f_solicitud',
    image: 'bt_firmaryregistrar_on',
  })
  const ready = readCarpetaForm(prepared.text, prepared.url, 'f_solicitud')
  const signed = await signCarpetaHash(
    identity,
    ready.fields['f_solicitud:hash'] ?? '',
  )
  const button = selectSigningConfirmation(prepared.text)
  const advice = `Junta: draft ${draft} may or may not be registered; check \`junta registros\` and \`junta carpeta-expedientes\` before filing it again`
  const response = await guardAct(advice, async () =>
    postCarpetaSignature(client, ready, signed, button),
  )
  const registration = readCarpetaRegistration(response.text)
  const error = readCarpetaFilingError(response.text)
  const evidence = await keepAfterAct(async () => ({
    response: await writeCarpetaEvidence(
      outDir,
      `${draft}-after-signing.html`,
      response.text,
    ),
  }))
  const registered =
    registration !== undefined || (error === undefined && 'unknown')
  return {
    draft,
    sha256,
    status: response.status,
    ...evidence,
    registration,
    registered,
    error,
    note: registered === 'unknown' ? advice : undefined,
  }
}
