/** `api/v1/ui-link/user-data-v2`: who the sede takes the certificate to be. */
export type AbonadoHolder = {
  readonly idNif: string
  readonly nombre: string
  readonly apellido1: string
  readonly apellido2: string
  readonly descSociedad: string
  readonly nifSociedad: string
  readonly isAbonated: boolean
  /** The e-mail the sede already holds for the NIF; never reused by the plan. */
  readonly mail?: string | undefined
}
