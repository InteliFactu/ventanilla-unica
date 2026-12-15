import { read111Cents } from '../../../tools/model111/validators/read111Cents'
import { parseZkWidgetValue } from '../../selfAssessmentDraft/parsers/parseZkWidgetValue'
import { findWidgetUuid } from '../../taxAddress/parsers/findWidgetUuid'

export const validate111Payment = (payment: string, result: string): void => {
  findWidgetUuid([payment], 'T1_NRC')
  if (
    parseZkWidgetValue(payment, 'formasDePago') !== 'A ingresar' ||
    ['ImporteResultado', 'T1_IMPORTE'].some(
      (key) =>
        read111Cents(parseZkWidgetValue(payment, key) ?? '') !==
        read111Cents(result),
    )
  )
    throw new Error('Unexpected AEAT amount or payment type')
}
