import type { VerifiedCalendar } from '../types/VerifiedCalendar'
import { fourthQuarter2027 } from './2027/fourthQuarter2027'

/** The first deadlines falling in 2027; the rest of the AEAT 2027 page is still to be copied. */
export const calendar2027: VerifiedCalendar = {
  year: 2027,
  coverage:
    'only the fourth quarter of 2026 for modelos 303, 130, 111 and 115; look up any other deadline of 2027 at the AEAT',
  sources: [
    'https://sede.agenciatributaria.gob.es/Sede/ayuda/calendario-contribuyente/calendario-contribuyente-2027/plazos-presentacion-autoliquidaciones-domiciliacion-bancaria.html',
  ],
  groups: fourthQuarter2027,
}
