import { findVerifiedCalendar } from './findVerifiedCalendar'
import { rolloverRule } from './rolloverRule'
import { selectDeadlines } from './selectors/selectDeadlines'
import type { FiscalCalendar } from './types/FiscalCalendar'
import type { FiscalCalendarQuery } from './types/FiscalCalendarQuery'

/**
 * The filing deadlines that fall in a calendar year, from AEAT pages only.
 * A modelo or a period the year's sources do not list is refused rather than
 * answered with an empty list, which would read as "nothing to file".
 */
export const readFiscalCalendar = (
  query: FiscalCalendarQuery,
): FiscalCalendar => {
  const calendar = findVerifiedCalendar(query.ejercicio)
  const listed = calendar.groups.some((group) =>
    group.modelos.some((modelo) => modelo === query.modelo),
  )
  if (query.modelo !== undefined && !listed) {
    throw new Error(
      `modelo ${query.modelo} is not verified in the ${String(query.ejercicio)} calendar`,
    )
  }
  const plazos = selectDeadlines(calendar, query)
  if (plazos.length === 0) {
    const known = selectDeadlines(calendar, { ...query, periodo: undefined })
    const periods = [...new Set(known.map((entry) => entry.periodo))].join(', ')
    throw new Error(
      `--periodo ${query.periodo ?? ''} has no deadline in the ${String(query.ejercicio)} calendar; periods: ${periods}`,
    )
  }
  return {
    ejercicio: calendar.year,
    ...(calendar.coverage === undefined
      ? {}
      : { cobertura: calendar.coverage }),
    aplazamiento: rolloverRule,
    fuentes: calendar.sources,
    plazos,
  }
}
