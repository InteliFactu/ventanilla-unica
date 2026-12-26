import { checkDeclared } from '../deregistration/checkDeclared'
import { pickComboItem } from '../deregistration/pickComboItem'
import { typeDateIntoDeclared } from '../deregistration/typeDateIntoDeclared'
import { typeIntoWidget } from '../taxAddress/typeIntoWidget'
import type { M036Session } from '../taxAddress/types/M036Session'
import type { InactivityRequest } from './types/InactivityRequest'

/** Fill casillas 140-141 and the signature; form state only, nothing is filed. */
export const fillInactivity = async (
  session: M036Session,
  request: InactivityRequest,
): Promise<void> => {
  await checkDeclared(session, 'T1_MOD_DEJAR_DE_EJERCER_140')
  await typeDateIntoDeclared(session, 'T1_MOD_FECHA_CESE_141', request.fecha)
  await typeIntoWidget(session, 'T1_LUGAR', request.lugar)
  await pickComboItem(session, 'T1_FIRMA_EN_CALIDAD', request.calidad)
  await typeIntoWidget(session, 'T1_FIRMADO', request.firmado)
}
