import type { AeatPayment } from '../types/AeatPayment'

/** What the reader of a MisPagos list must know about it, its gaps included. */
export const paymentListNotes = (
  payments: readonly AeatPayment[],
): readonly string[] => {
  const withoutNrc = payments.filter(({ nrc }) => nrc === undefined).length
  return [
    'MisPagos answers for the NIF of the certificate, never for a represented one',
    'a receipt does not carry the clave de liquidacion the payment was applied to',
    ...(withoutNrc > 0
      ? [
          `${String(withoutNrc)} payment(s) carry no Descargar link: they are listed without NRC or receipt`,
        ]
      : []),
    ...(payments.length === 0
      ? [
          'MisPagos printed its table without any payment; confirm it at the sede before paying something again',
        ]
      : []),
  ]
}
