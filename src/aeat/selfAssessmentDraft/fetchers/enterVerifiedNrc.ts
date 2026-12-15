import { findWidgetUuid } from '../../taxAddress/parsers/findWidgetUuid'
import { parsePresentationCheck } from '../parsers/parsePresentationCheck'
import type { NrcPayment } from '../types/NrcPayment'
import { validateSelfAssessmentNrc } from '../validators/validateSelfAssessmentNrc'
import { postDraftEvent } from './postDraftEvent'

/** Check the NRC against MisPagos, then type it into the payment window's `T1_NRC` as the browser's change event does. */
export const enterVerifiedNrc = async ({
  client,
  session,
  header,
  paymentAnswer,
  nrc,
}: NrcPayment): Promise<void> => {
  const { formaDePago, resultado } = parsePresentationCheck(paymentAnswer, '')
  if (formaDePago !== 'A ingresar')
    throw new Error('An NRC only applies to a result "A ingresar"')
  await validateSelfAssessmentNrc(client, header, resultado, nrc)
  await postDraftEvent(session, {
    cmd: 'onChange',
    uuid: findWidgetUuid([paymentAnswer], 'T1_NRC'),
    data: { value: nrc, start: nrc.length },
  })
}
