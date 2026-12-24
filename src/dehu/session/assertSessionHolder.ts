import { readJwtUsername } from './readJwtUsername'

/** Refuse a session of another holder; without an expected NIF any session is accepted. */
export const assertSessionHolder = (
  authData: string,
  expectedNif: string | undefined,
): void => {
  if (
    expectedNif !== undefined &&
    readJwtUsername(authData).toUpperCase() !== expectedNif.toUpperCase()
  )
    throw new Error('DEHU: the session belongs to a different holder')
}
