import type { NrcPayment } from './NrcPayment'

/** How a 303's payment window is settled: with a prior-payment NRC, a deferral request, or neither. */
export type PaymentChoice = Omit<NrcPayment, 'nrc'> & {
  readonly nrc: string | undefined
  readonly deferral: boolean
}
