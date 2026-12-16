/**
 * The `emailN_confirmacion` value the DEHU front sends back for a listed email:
 * its holder `ContactMapper.mapFrom` sets the form's `confirmed` to true only
 * for status 0 (or "0"), and `mapTo` sends that boolean, not the status.
 */
export const frontConfirmationFlag = (status: unknown): boolean =>
  status === 0 || status === '0'
