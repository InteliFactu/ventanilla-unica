import { calendar2025 } from './data/calendar2025'
import { calendar2026 } from './data/calendar2026'
import { calendar2027 } from './data/calendar2027'
import type { VerifiedCalendar } from './types/VerifiedCalendar'

/** Every calendar year whose deadlines were read from the AEAT, by year. */
export const verifiedCalendars: ReadonlyMap<number, VerifiedCalendar> = new Map(
  [calendar2025, calendar2026, calendar2027].map((calendar) => [
    calendar.year,
    calendar,
  ]),
)
