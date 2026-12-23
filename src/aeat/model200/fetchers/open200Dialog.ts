import { unescapeZkLabel } from '../../filings/mappers/unescapeZkLabel'
import { zkSelectData } from '../../filings/mappers/zkSelectData'
import { parseComboItems } from '../../filings/parsers/parseComboItems'
import { openPaymentWindow } from '../../selfAssessmentDraft/fetchers/openPaymentWindow'
import { openSignatureDialog } from '../../selfAssessmentDraft/fetchers/openSignatureDialog'
import { postDraftEvent } from '../../selfAssessmentDraft/fetchers/postDraftEvent'
import { parsePresentationCheck } from '../../selfAssessmentDraft/parsers/parsePresentationCheck'
import type { SignatureDialog } from '../../selfAssessmentDraft/types/SignatureDialog'
import { findWidgetUuid } from '../../taxAddress/parsers/findWidgetUuid'
import type { Form200 } from '../types/Form200'

/**
 * Open the payment window, pick "Resultado cero" and open the "Diálogo Firma",
 * which files nothing. A result to pay or to refund is refused: neither has
 * been verified against the form.
 */
export const open200Dialog = async ({
  session,
  form,
}: Form200): Promise<SignatureDialog> => {
  const payment = await openPaymentWindow(session, form)
  const { resultado } = parsePresentationCheck(payment, '')
  const combo = findWidgetUuid([payment], 'formasDePago')
  const zero = parseComboItems(payment, combo).find(
    ({ label }) => unescapeZkLabel(label) === 'Resultado cero',
  )
  if (resultado !== '0,00' || !zero)
    throw new Error(
      `only a modelo 200 with a zero result is supported, this one is ${resultado}`,
    )
  await postDraftEvent(session, {
    cmd: 'onSelect',
    uuid: combo,
    data: zkSelectData(zero.uuid),
  })
  return openSignatureDialog(session, payment)
}
