import { toMoneyAmount } from '../../money/mappers/toMoneyAmount'
import { isEuroAmountText } from '../../paymentLetter/validators/isEuroAmountText'
import type { AeatPayment } from '../types/AeatPayment'
import { isMisPagosCalendarDate } from '../validators/isMisPagosCalendarDate'
import { isoDateFromSpanish } from './isoDateFromSpanish'
import { justificanteFromCell } from './justificanteFromCell'
import { splitModeloField } from './splitModeloField'

/** One MisPagos row from its six data cells and the NRC of its Descargar link, when it has one. */
export const paymentFromCells = (
  cells: readonly string[],
  nrc: string | undefined,
): AeatPayment => {
  const [
    tipo = '',
    modeloCell = '',
    justificante = '',
    importe = '',
    entidad = '',
    fecha = '',
  ] = cells
  const amountText = importe.replace(/[\s€\u0080]+$/, '')
  const date = isoDateFromSpanish(fecha)
  if (!isEuroAmountText(amountText) || !isMisPagosCalendarDate(date))
    throw new Error(
      'AEAT: MisPagos returned a payment with an invalid amount or date',
    )
  return {
    tipo,
    ...splitModeloField(modeloCell),
    justificante: justificanteFromCell(justificante, nrc),
    nrc,
    importe: toMoneyAmount(amountText),
    entidad,
    fecha: date,
  }
}
