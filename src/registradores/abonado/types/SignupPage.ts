import type { SelectOption } from '../../../html/types/SelectOption'

/** What the abonado sign-up page itself shows, without its Vue templates. */
export type SignupPage = {
  readonly csrf: string
  /** Absolute URL the form posts to. */
  readonly action: string
  /** The services the new account can be signed up for: radio value (`legacyUserServices`) and label. */
  readonly services: readonly SelectOption[]
  /** The reCAPTCHA site key, when the page guards the form with one. */
  readonly captchaSiteKey?: string | undefined
  /** The sentence about the prepaid balance, as the page words it. */
  readonly walletNotice?: string | undefined
}
