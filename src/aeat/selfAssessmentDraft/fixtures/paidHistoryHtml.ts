import { misPagosHistoryHtml } from '../../accountPayment/fixtures/misPagosHistoryHtml'
import { presentationTestNrc } from './presentationTestNrc'

/** A MisPagos history holding the 81,20 payment of the test 303. */
export const paidHistoryHtml = (): string =>
  misPagosHistoryHtml()
    .replace('Liquidación', 'Autoliquidación')
    .replace('>010<', '>303/2025/1T<')
    .replace('3,00', '81,20')
    .replace('010000000002BXYZ123456', presentationTestNrc)
