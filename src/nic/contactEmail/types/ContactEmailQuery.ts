/** Which ES-NIC contact gets which new email. */
export type ContactEmailQuery = {
  /** The contact handle, e.g. `1000AA1-ESNIC-F5`. */
  readonly identificador: string
  readonly email: string
}
