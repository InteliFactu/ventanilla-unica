/** What the sede answers to `aceptacion`: HTTP 200 with `KO` is a refusal. */
export type RegistradoresAcceptanceAnswer = {
  readonly estado?: string | undefined
  readonly descripcionError?: string | undefined
}
