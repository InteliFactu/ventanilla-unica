/** What `registradores notificaciones` asks for. */
export type RegistradoresNotificationsQuery = {
  /** Name or id of the user to act as; absent, one with pending notifications. */
  readonly user?: string | undefined
  /** Limits the listing and the download to these identifiers. */
  readonly ids?: readonly string[] | undefined
  /** Where the readable documents are written; absent, nothing is downloaded. */
  readonly outDir?: string | undefined
}
