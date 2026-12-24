import { guardAct } from '../../write/guardAct'
import { clickUuid } from './clickUuid'
import { dispatchM036Event } from './dispatchM036Event'
import { findButtonUuid } from './parsers/findButtonUuid'
import { findWidgetUuid } from './parsers/findWidgetUuid'
import { parsePresenvaliPayload } from './parsers/parsePresenvaliPayload'
import { parseTaxAddressReceipt } from './parsers/parseTaxAddressReceipt'
import { tickWidget } from './tickWidget'
import type { M036Session } from './types/M036Session'
import type { TaxAddressReceipt } from './types/TaxAddressReceipt'
import { blockingM036Errors } from './validators/blockingM036Errors'
import { isM036Accepted } from './validators/isM036Accepted'
import { isM036Presented } from './validators/isM036Presented'

/**
 * THE ACT: "Firmar y Enviar" and "Aceptar envío", which registers the 036 and
 * mints its expediente and CSV, then the desktop-level `onPresenvali` echo the
 * page script sends (no target widget, payload wrapped in an array), which only
 * renders the receipt. Never retry after "Aceptar envío": each retry files
 * another 036.
 */
export const submitM036 = async (
  session: M036Session,
): Promise<TaxAddressReceipt> => {
  const signed = await clickUuid(
    session,
    findButtonUuid(session.html, 'Firmar y Enviar'),
  )
  const errors = blockingM036Errors(signed)
  if (errors) throw new Error(`AEAT: the 036 refused the signature (${errors})`)
  if (!isM036Accepted(signed))
    throw new Error(
      'AEAT: the answer to "Firmar y Enviar" was not recognised; nothing was filed',
    )
  await tickWidget(session, 'chAceptar')
  const acceptUuid = findWidgetUuid(session.blobs, 'btnAceptarEnvio')
  return guardAct(
    'AEAT: the 036 may or may not be filed; check the census (`aeat censo`) before trying again, because each try files another one',
    async () => {
      const accepted = await clickUuid(session, acceptUuid)
      const presented = await dispatchM036Event(session, {
        cmd: 'onPresenvali',
        data: { '': [parsePresenvaliPayload(accepted)] },
      })
      const receipt = parseTaxAddressReceipt(presented)
      if (!isM036Presented(presented))
        throw new Error(
          `the presentation did not confirm (${receipt.labels.slice(0, 2).join(' / ')})`,
        )
      return receipt
    },
  )
}
