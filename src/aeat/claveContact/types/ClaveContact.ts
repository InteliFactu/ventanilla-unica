/**
 * The phone and e-mail the Cl@ve registry holds for a persona física, as the
 * AEAT "Modificación en Cl@ve" form prefills them. `state` is the registry
 * code the form carries (`AL`: registered); the mobile is foreign when
 * `prefix` is set.
 */
export type ClaveContact = {
  readonly nif: string
  readonly name: string | null
  readonly state: string | null
  readonly foreignMobile: boolean
  readonly prefix: string | null
  readonly mobile: string | null
  readonly email: string | null
}
