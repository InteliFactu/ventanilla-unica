import type { SignedRegEntry } from '../types/SignedRegEntry'

/** Whether `registry/signCertificate/:uuid` took the signature; an answer that says neither yes nor no is an error. */
export const readSignedEntry = (answer: unknown): boolean => {
  const sign = (answer as Partial<SignedRegEntry> | null)?.sign
  if (typeof sign !== 'boolean')
    throw new Error('the answer does not say whether the signature was taken')
  return sign
}
