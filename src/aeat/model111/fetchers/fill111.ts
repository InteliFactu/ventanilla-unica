import type { DraftSession } from '../../selfAssessmentDraft/types/DraftSession'
import { findWidgetUuid } from '../../taxAddress/parsers/findWidgetUuid'
import { change111 } from '../mappers/change111'
import { groupEvents } from '../mappers/groupEvents'
import { periodEvents } from '../mappers/periodEvents'
import type { Return111 } from '../types/Return111'
import { post111Events } from './post111Events'

export const fill111 = async (
  session: DraftSession,
  html: string,
  data: Return111,
): Promise<void> => {
  await post111Events(session, [
    [findWidgetUuid([html], 'opcion1'), 'onCheck', { '': true }],
    [findWidgetUuid([html], 'btnAceptar'), 'onClick', {}],
  ])
  await post111Events(session, [
    change111(html, 'T1_NIF', data.nif),
    change111(html, 'T1_APELLIDOS', data.nombre),
    change111(html, 'T1_EJERCICIO', data.ejercicio),
  ])
  await post111Events(session, periodEvents(html, data.periodo))
  const events = [
    ...groupEvents(html, data.trabajo, 1),
    ...groupEvents(html, data.actividades, 7),
  ]
  if (data.complementaria)
    events.push([
      findWidgetUuid([html], 'T1_COMPLEMENTARIA'),
      'onCheck',
      { '': true },
    ])
  await post111Events(session, events)
  if (data.complementaria && data.anterior)
    await post111Events(session, [
      change111(html, 'T0100029', data.anterior),
      change111(html, 'T1_JUSTIFICANTE', data.complementaria),
    ])
}
