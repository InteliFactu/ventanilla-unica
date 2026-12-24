import { readFile } from 'node:fs/promises'

import type { CertificateIdentity } from '../../certificate/types/CertificateIdentity'
import { writeSignedFile } from '../xades/writeSignedFile'
import { selectCommonName } from './selectors/selectCommonName'
import { signPdfStamped } from './signPdfStamped'
import type { SignPdfFileRequest } from './types/SignPdfFileRequest'
import type { SignPdfFileResult } from './types/SignPdfFileResult'
import { drawsStamp } from './validators/drawsStamp'

/** Read a PDF, sign it (PAdES-B-B, incremental update) and write the signed copy; never over an existing file. */
export const signPdfFile = async (
  identity: CertificateIdentity,
  request: SignPdfFileRequest,
): Promise<SignPdfFileResult> => {
  // The path is the holder's own, given on the command line.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const original = await readFile(request.input)
  const signed = await signPdfStamped(identity, original, {
    ...request.options,
    timestamp: request.timestamp,
    documentTimestamp: request.documentTimestamp,
  })
  await writeSignedFile(request.output, signed)
  return {
    input: request.input,
    output: request.output,
    bytes: signed.length,
    signer: selectCommonName(identity),
    visible: drawsStamp(request.options),
    subFilter: request.options.subFilter ?? 'ETSI.CAdES.detached',
  }
}
