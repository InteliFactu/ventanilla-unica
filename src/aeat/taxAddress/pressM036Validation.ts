import { clickUuid } from './clickUuid'
import { findButtonUuid } from './parsers/findButtonUuid'
import type { M036Session } from './types/M036Session'
import { blockingM036Errors } from './validators/blockingM036Errors'
import { isM036Accepted } from './validators/isM036Accepted'

/** Press "Validar declaración"; any AEAT error stops before the signature. */
export const pressM036Validation = async (
  session: M036Session,
): Promise<void> => {
  const answer = await clickUuid(
    session,
    findButtonUuid(session.html, 'Validar declaraci'),
  )
  const errors = blockingM036Errors(answer)
  if (errors)
    throw new Error(
      `AEAT: the 036 did not validate (${errors}); nothing was filed`,
    )
  if (!isM036Accepted(answer))
    throw new Error(
      'AEAT: the answer to "Validar declaración" does not say the 036 is valid; nothing was filed',
    )
}
