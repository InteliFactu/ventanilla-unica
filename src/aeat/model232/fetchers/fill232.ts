import { postDraftEvent } from '../../selfAssessmentDraft/fetchers/postDraftEvent'
import type { DraftSession } from '../../selfAssessmentDraft/types/DraftSession'
import { change232 } from '../mappers/change232'
import { zkMadridDate } from '../mappers/zkMadridDate'
import { findNthWidgetUuid } from '../parsers/findNthWidgetUuid'
import type { Return232 } from '../types/Return232'

/** Identify the declarant, open a new return and type every operation, one request per field, in the order the form was proven with. */
export const fill232 = async (
  session: DraftSession,
  html: string,
  data: Return232,
): Promise<void> => {
  const send = async (uuid: string, value: string): Promise<string> =>
    postDraftEvent(session, change232(uuid, value))
  await send(findNthWidgetUuid(html, 'T1_EJERCICIO', 1), data.ejercicio)
  await send(findNthWidgetUuid(html, 'T1_NIF', 1), data.nif)
  await send(findNthWidgetUuid(html, 'T1_APELLIDOS', 1), data.nombre)
  const identified = await postDraftEvent(session, {
    cmd: 'onClick',
    uuid: findNthWidgetUuid(html, 'btAceptar', 0),
    data: {},
  })
  await postDraftEvent(session, {
    cmd: 'onClick',
    uuid: findNthWidgetUuid(identified, 'btNueva', 0),
    data: {},
  })
  for (const [id, ddmmyyyy] of [
    ['tfechainicio', data.inicio],
    ['T1_FECHAFIN_DEVENGO', data.fin],
  ] as const)
    await postDraftEvent(session, {
      cmd: 'onChange',
      uuid: findNthWidgetUuid(html, id, 0),
      data: { value: zkMadridDate(ddmmyyyy), start: 10, z$dateKeys: ['value'] },
    })
  await send(findNthWidgetUuid(html, 'T1_CNAE', 0), data.cnae)
  for (const record of data.records) {
    await postDraftEvent(session, {
      cmd: 'onClick',
      uuid: findNthWidgetUuid(html, '_id_nuevo', 0),
      data: {},
    })
    for (const [id, value] of [
      ['T2_COD_PROV_INFO', record.provincia],
      ['T2_NIF_INFO', record.nif],
      ['T2_FJ', record.fj],
      ['T2_APELLIDOSNOMBRE_INFO', record.nombre],
      ['T2_TIPOVINCULACION_INFO', record.vinculacion],
      ['T2_TIPOOPERACION_INFO', record.tipo],
      ['T2_INGRESOPAGO_INFO', record.ingresoPago],
      ['T2_METVAL_INFO', record.metodo],
      ['T2_IMPOPERACION_INFO', record.importe],
    ] as const)
      await send(findNthWidgetUuid(html, id, 0), value)
  }
}
