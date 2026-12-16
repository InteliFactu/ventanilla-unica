/** The body of the front's `verifyEmail` PUT: the holder, the added address and the code DEHU mailed to it. */
export type EmailVerificationRequest = {
  readonly nif: string
  readonly email: string
  readonly code: string
}
