import { htmlResponse } from '../../http/fixtures/htmlResponse'
import type { HttpResponse } from '../../http/types/HttpResponse'

/** A synthetic 200 JSON answer of the sede's API. */
export const registradoresJsonResponse = (body: unknown): HttpResponse =>
  htmlResponse(
    'https://api-sede-pub-auth.registradores.org/api',
    JSON.stringify(body),
  )
