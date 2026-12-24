import { aeatFormOptionNotes } from './aeatFormOptionNotes'
import { aeatPaymentOptionNotes } from './aeatPaymentOptionNotes'
import { aeatProcedureOptionNotes } from './aeatProcedureOptionNotes'
import { agencyOptionNotes } from './agencyOptionNotes'
import { regionalOptionNotes } from './regionalOptionNotes'
import { registryOptionNotes } from './registryOptionNotes'
import { signingOptionNotes } from './signingOptionNotes'
import { stateOptionNotes } from './stateOptionNotes'

/** Notes of one command's option, by `portal action option`; they win over the shared ones. */
export const ownOptionNotes: Readonly<Record<string, string>> = {
  ...aeatFormOptionNotes,
  ...aeatPaymentOptionNotes,
  ...aeatProcedureOptionNotes,
  ...agencyOptionNotes,
  ...regionalOptionNotes,
  ...registryOptionNotes,
  ...signingOptionNotes,
  ...stateOptionNotes,
}
