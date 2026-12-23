/** One notification or communication of the Registradores sede. */
export type RegistradoresNotification = {
  readonly id: string
  readonly procedure?: string | undefined
  /** The sede's code, such as `RITDR`. */
  readonly kind: string
  /** What the code means; it tells a full registration from a defective one before opening. */
  readonly kindName?: string | undefined
  /** `PENDIENTE`, `NOTIFICADA`, `REHUSADA`, `EXPIRADA` or `ANULADA`. */
  readonly state: string
  readonly registry?: string | undefined
  readonly availableOn?: string | undefined
  readonly expiresOn?: string | undefined
  readonly title?: string | undefined
  readonly message?: string | undefined
  readonly reference?: string | undefined
  /** The sede lets the acting user accept it now. */
  readonly canAccept: boolean
  /** Its documents can be read without any act. */
  readonly hasContent: boolean
  /** It carries the voucher of an acceptance or refusal. */
  readonly hasVoucher: boolean
}
