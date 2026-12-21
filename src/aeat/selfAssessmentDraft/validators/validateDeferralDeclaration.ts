/** Refuse to sign a deferral whose signed file is not declaration type A (debt recognition with a deferral request). */
export const validateDeferralDeclaration = (signedText: string): void => {
  const type = /<T30301000> (\w)/.exec(signedText)?.[1]
  if (type !== 'A')
    throw new Error(
      `AEAT: the signed 303 is declaration type ${type ?? 'unknown'}, not A (deferral)`,
    )
}
