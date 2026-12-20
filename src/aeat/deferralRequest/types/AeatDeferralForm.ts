/** What the data screen of the deferral form carries that a submission must echo or reuse. */
export type AeatDeferralForm = {
  /** The screen's hidden inputs (`fAccion`, `nifdeudor`, `ncodiobli`, `kliq`, `valorRbotonCapturaPerio`). */
  readonly hidden: Readonly<Record<string, string>>
  /** The account the AEAT already holds for direct debit, from `returnDatosDomi()`; empty when none. */
  readonly ownIban: string
  /** The firma básica signer, `_fbNif` and `_fbNombre`. */
  readonly signerNif: string
  readonly signerName: string
  /** The default text of the "Motivo de la Solicitud" textarea. */
  readonly motivo: string
}
