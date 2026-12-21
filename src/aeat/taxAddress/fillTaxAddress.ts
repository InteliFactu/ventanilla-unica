import { chooseStreet } from './chooseStreet'
import { taxAddressWidgets } from './taxAddressWidgets'
import { tickWidget } from './tickWidget'
import { typeIntoWidget } from './typeIntoWidget'
import type { M036Session } from './types/M036Session'
import type { TaxAddressRequest } from './types/TaxAddressRequest'

/** Tick the casilla and fill the legal-entity address page; form state only, nothing is filed. */
export const fillTaxAddress = async (
  session: M036Session,
  request: TaxAddressRequest,
): Promise<void> => {
  const widgets = taxAddressWidgets[request.domicilio]
  await tickWidget(session, widgets.box)
  await typeIntoWidget(session, 'T1_LUGAR', request.lugar)
  await typeIntoWidget(session, 'T1_FIRMA_EN_CALIDAD', request.calidad)
  await typeIntoWidget(session, 'T1_FIRMADO', request.firmado)
  await chooseStreet(session, request)
  await typeIntoWidget(session, widgets.numberType, request.tipoNumero)
  await typeIntoWidget(session, widgets.number, request.numero)
  if (request.complemento)
    await typeIntoWidget(session, widgets.complemento, request.complemento)
  if (widgets.catastral) {
    await typeIntoWidget(session, widgets.catastral.situation, '1')
    await typeIntoWidget(
      session,
      widgets.catastral.reference,
      request.referenciaCatastral.toUpperCase(),
    )
  }
  await tickWidget(session, 'TITULARES_REALES_NO_VARIACION')
}
