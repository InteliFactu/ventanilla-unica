/**
 * Whether a value looks like the número de soporte of a DNI or NIE: nine
 * letters and digits (`ABC123456` on a DNI, `E12345678` on a NIE), the
 * `maxlength` of the AEAT field.
 */
export const isSupportNumber = (value: string): boolean =>
  /^[A-Z0-9]{9}$/i.test(value)
