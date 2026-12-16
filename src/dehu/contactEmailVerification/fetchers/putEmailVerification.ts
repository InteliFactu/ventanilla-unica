import type { HttpClient } from '../../../http/types/HttpClient'
import { apiHeaders } from '../../api/apiHeaders'
import { dehuUrls } from '../../api/dehuUrls'
import type { EmailVerificationRequest } from '../types/EmailVerificationRequest'

/**
 * PUT `v1/contact/verify/<base64 NIF>` with `{nif, email, code}`, the
 * front's `verifyEmail`: the code DEHU mailed to an added address. The front
 * reads any 2xx as verified and, on an error (a wrong code answers 409, which
 * it keeps out of its global error banner), asks for the code again.
 */
export const putEmailVerification = async (
  client: HttpClient,
  authData: string,
  verification: EmailVerificationRequest,
): Promise<void> => {
  const response = await client.request(
    `${dehuUrls.contactVerify}${Buffer.from(verification.nif).toString('base64')}`,
    {
      method: 'PUT',
      body: JSON.stringify(verification),
      headers: { ...apiHeaders(authData), 'Content-Type': 'application/json' },
      referer: `${dehuUrls.base}/es/contact-and-notices`,
    },
  )
  if (response.status < 200 || response.status > 299)
    throw new Error(
      `DEHU: the email verification answered HTTP ${String(response.status)}`,
    )
}
