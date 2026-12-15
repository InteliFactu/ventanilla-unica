import type { BillingPlace } from '../../nota/types/BillingPlace'
import type { AbonadoHolder } from './AbonadoHolder'
import type { AbonadoQuery } from './AbonadoQuery'
import type { AbonadoSociedad } from './AbonadoSociedad'
import type { SignupPage } from './SignupPage'

/** Everything the sign-up fields are made from. */
export type SignupSource = {
  readonly query: AbonadoQuery
  readonly holder: AbonadoHolder
  readonly sociedad: AbonadoSociedad
  readonly page: SignupPage
  readonly place: BillingPlace
}
