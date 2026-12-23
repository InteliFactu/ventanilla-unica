/** What `registradores comparecer` asks for. */
export type RegistradoresAppearanceRequest = {
  readonly id: string
  readonly user?: string | undefined
  readonly outDir?: string | undefined
  /** False only plans: nothing is accepted. */
  readonly confirm: boolean
}
