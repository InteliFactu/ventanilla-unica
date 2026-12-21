import { unescapeZkLabel } from '../../filings/mappers/unescapeZkLabel'
import { zkSelectData } from '../../filings/mappers/zkSelectData'
import { parseComboItems } from '../../filings/parsers/parseComboItems'
import { findWidgetUuid } from '../../taxAddress/parsers/findWidgetUuid'
import { deferralPaymentLabel } from '../constants/deferralPaymentLabel'
import { parsePresentationCheck } from '../parsers/parsePresentationCheck'
import type { DraftSession } from '../types/DraftSession'
import { postDraftEvent } from './postDraftEvent'

/**
 * Pick "Reconocimiento de deuda con solicitud de aplazamiento" in the payment
 * window's `formasDePago`, as the browser's select event does. The form then
 * signs the file as declaration type A and asks for no NRC. Files nothing.
 */
export const chooseDeferralPayment = async (
  session: DraftSession,
  paymentAnswer: string,
): Promise<void> => {
  const { formaDePago } = parsePresentationCheck(paymentAnswer, '')
  if (formaDePago !== 'A ingresar')
    throw new Error('A deferral only applies to a result "A ingresar"')
  const combo = findWidgetUuid([paymentAnswer], 'formasDePago')
  const item = parseComboItems(paymentAnswer, combo).find(
    ({ label }) => unescapeZkLabel(label) === deferralPaymentLabel,
  )
  if (item === undefined)
    throw new Error(
      `AEAT: the payment window offers no "${deferralPaymentLabel}"`,
    )
  await postDraftEvent(session, {
    cmd: 'onSelect',
    uuid: combo,
    data: zkSelectData(item.uuid),
  })
}
