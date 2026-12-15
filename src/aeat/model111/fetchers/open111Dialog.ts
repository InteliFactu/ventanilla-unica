import { parsePresentationCheck } from '../../selfAssessmentDraft/parsers/parsePresentationCheck'
import type { PresentationCheck } from '../../selfAssessmentDraft/types/PresentationCheck'
import { validatePresentationCheck } from '../../selfAssessmentDraft/validators/validatePresentationCheck'
import { change111 } from '../mappers/change111'
import type { Open111 } from '../types/Open111'
import type { Return111 } from '../types/Return111'
import { post111Events } from './post111Events'

/** Only the payment panel launcher is allowed here. The final control lives in a separate dialog. */
export const open111Dialog = async (
  { session, payment }: Open111,
  data: Return111,
  nrc: string,
): Promise<readonly [string, PresentationCheck]> => {
  const launcher =
    /'zul\.wgt\.Button','(\w+)',\{id:'boton',[^\n]*label:'Firmar y Enviar'/.exec(
      payment,
    )?.[1]
  if (
    !launcher ||
    !payment.includes("id:'compFirmaDeclaracionReferencia'") ||
    payment.includes("id:'btnAceptarEnvio'")
  )
    throw new Error('Missing signature dialog launcher')
  await post111Events(session, [change111(payment, 'T1_NRC', nrc)])
  const dialog = await post111Events(session, [[launcher, 'onClick', {}]])
  if (!dialog.includes("id:'ventanaDialogoFirma'"))
    throw new Error('AEAT did not open the signature dialog')
  const check = parsePresentationCheck(payment, dialog)
  validatePresentationCheck(check, data)
  if (!check.signer || !check.signedText.includes(data.page.slice(0, 551)))
    throw new Error('AEAT signature content differs from modelo 111')
  return [dialog, check]
}
