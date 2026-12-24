import { formatSlashDate } from '../formatters/formatSlashDate'
import type { GobexDateRange } from '../types/GobexDateRange'
import { parseSlashDate } from './parseSlashDate'

/**
 * `desde`..`hasta` (both `dd/mm/aaaa`, inclusive) cut into consecutive
 * windows of at most `days` days, oldest first. An inverted range is refused:
 * no window would read as an empty list.
 */
export const slashDateWindows = (
  desde: string,
  hasta: string,
  days: number,
): GobexDateRange[] => {
  const first = parseSlashDate(desde)
  const end = parseSlashDate(hasta)
  if (first > end) throw new Error('Junta: --desde must not be after --hasta')
  const windows: GobexDateRange[] = []
  for (
    let start = first;
    start <= end;
    start = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + days,
    )
  ) {
    const last = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + days - 1,
    )
    windows.push({
      desde: formatSlashDate(start),
      hasta: formatSlashDate(last < end ? last : end),
    })
  }
  return windows
}
