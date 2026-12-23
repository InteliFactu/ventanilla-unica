/** One user the certificate can act as at the sede (`usuarios-representar`), with its pending notifications. */
export type RegistradoresActingUser = {
  readonly id: string
  readonly nombre: string
  readonly identificationNumber: string
  /** `ESPORADICO` is the holder, `REPRESENTANTE_ESPORADICO` a represented company, `ABONADO` a subscriber account. */
  readonly tipo: string
  readonly notificacionesPendientes: number
}
