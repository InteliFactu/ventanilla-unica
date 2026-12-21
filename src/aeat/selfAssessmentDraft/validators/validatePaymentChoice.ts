/** A deferral settles the result without payment, so it cannot carry the NRC of a prior payment. */
export const validatePaymentChoice = (
  nrc: string | undefined,
  deferral: boolean,
): void => {
  if (deferral && nrc !== undefined)
    throw new Error('--aplazamiento si and --nrc exclude each other')
}
