import { findWidgetUuid } from '../../taxAddress/parsers/findWidgetUuid'
import type { DraftSession } from '../types/DraftSession'
import { pressDraftButton } from './pressDraftButton'

/** "Presentar declaración" (`btnPagarModal`) opens the payment window; files nothing. */
export const openPaymentWindow = async (
  session: DraftSession,
  html: string,
): Promise<string> =>
  pressDraftButton(session, findWidgetUuid([html], 'btnPagarModal'))
