import type { HttpResponse } from '../../http/types/HttpResponse'

/** Refuse a login answer without the sede's logout link: the certificate opened no session. */
export const assertStaSession = (
  response: HttpResponse,
  host: string,
): void => {
  if (
    response.status !== 200 ||
    !response.text.includes('CarpetaPrivate/Logout')
  )
    throw new Error(`${host}: certificate login did not open a session`)
}
