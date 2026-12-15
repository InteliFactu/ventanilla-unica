/** What `registradores alta-abonado` needs beyond what the certificate and the sede give. */
export type AbonadoQuery = {
  readonly correo: string
  readonly telefono: string
  readonly direccion: string
  readonly codigoPostal: string
  /** The billing town, as the sede lists it for the province of the postal code. */
  readonly municipio: string
  /** The representative's position, one of the codes the sede allows (`ADMINISTRADOR`...). */
  readonly cargo: string
  readonly irpfRetention: boolean
  /** The new account's user name. */
  readonly usuario: string
  /** A solved reCAPTCHA response; required only to submit. */
  readonly captcha?: string | undefined
  readonly outDir?: string | undefined
}
