import type { PaymentChoice } from '../types/PaymentChoice'
import { chooseDeferralPayment } from './chooseDeferralPayment'
import { enterVerifiedNrc } from './enterVerifiedNrc'

/** Settle the payment window before signing: pick the deferral forma de pago, or type a verified NRC, or leave it. */
export const fillPaymentWindow = async (
  choice: PaymentChoice,
): Promise<void> => {
  const { nrc, deferral, ...payment } = choice
  if (deferral)
    return chooseDeferralPayment(payment.session, payment.paymentAnswer)
  if (nrc !== undefined) await enterVerifiedNrc({ ...payment, nrc })
}
