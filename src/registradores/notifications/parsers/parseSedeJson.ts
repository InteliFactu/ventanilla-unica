import type { HttpResponse } from '../../../http/types/HttpResponse'

/** The JSON body of a sede answer; a login page or an error status throws, naming `what` was asked. */
export const parseSedeJson = (
  response: HttpResponse,
  what: string,
): unknown => {
  let answer: unknown
  try {
    answer = JSON.parse(response.text)
  } catch {
    answer = undefined
  }
  if (response.status !== 200 || answer === undefined)
    throw new Error(
      `registradores: ${what} did not answer as expected (HTTP ${String(response.status)} at ${response.url.split('?')[0] ?? ''})`,
    )
  return answer
}
