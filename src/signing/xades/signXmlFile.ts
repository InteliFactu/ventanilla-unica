import { basename } from 'node:path'

import type { CertificateIdentity } from '../../certificate/types/CertificateIdentity'
import { agePolicy } from './agePolicy'
import { facturaeProfile } from './facturaeProfile'
import { readContentFile } from './fetchers/readContentFile'
import { signXmlFileNotes } from './mappers/signXmlFileNotes'
import { parseOptionalXml } from './parsers/parseOptionalXml'
import { signXml } from './signXml'
import { timestampXadesSignature } from './timestampXadesSignature'
import type { SignXmlFileRequest } from './types/SignXmlFileRequest'
import type { SignXmlFileResult } from './types/SignXmlFileResult'
import { assertSignaturesSurvive } from './validators/assertSignaturesSurvive'
import { assertUnsignedFacturae } from './validators/assertUnsignedFacturae'
import { writeSignedFile } from './writeSignedFile'

/** Sign `--in` with the holder's certificate and write the result to `--out`. */
export const signXmlFile = async (
  request: SignXmlFileRequest,
  identity: CertificateIdentity,
): Promise<SignXmlFileResult> => {
  const content = await readContentFile(request.input)
  const document = parseOptionalXml(content)
  if (document !== undefined && request.mode === 'enveloped') {
    if (request.policy === 'facturae') assertUnsignedFacturae(document.root)
    assertSignaturesSurvive(document.root)
  }
  const result = signXml(identity, content, {
    mode: request.mode,
    ...(request.policy === 'facturae' ? facturaeProfile : {}),
    ...(request.policy === 'age' ? { policy: agePolicy } : {}),
    ...(request.mode === 'detached'
      ? { detachedUri: basename(request.input) }
      : {}),
  })
  const xml =
    request.timestamp === undefined
      ? result.xml
      : await timestampXadesSignature(result, request.timestamp)
  await writeSignedFile(request.output, xml)
  return {
    out: request.output,
    mode: result.mode,
    policy: request.policy,
    signatureId: result.signatureId,
    bytes: xml.length,
    signer: result.signer,
    notes: signXmlFileNotes(request, document !== undefined),
  }
}
