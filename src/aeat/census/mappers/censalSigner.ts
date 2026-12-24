import { holderSigner } from '../../compliance/mappers/holderSigner'
import type { CensalCertificateRequest } from '../types/CensalCertificateRequest'
import type { EmceSigner } from '../types/EmceSigner'

/**
 * Sign the "firma básica" with the NIF and name of the request, refusing first
 * a confirmation page that names another holder. No fixture proves that this
 * servlet prints the identity, so a page without it is not refused here: the
 * command already checks `--nif` against the certificate.
 */
export const censalSigner =
  (request: CensalCertificateRequest): EmceSigner =>
  (confirmationHtml) => {
    if (confirmationHtml.includes('_fbNif'))
      holderSigner(request.nif)(confirmationHtml)
    return request
  }
