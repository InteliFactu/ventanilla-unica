/**
 * Midnight in Madrid of a `ddmmyyyy` date as the UTC `y.m.d.h.0.0.0` string a
 * ZK datebox sends (1-based month): 28-08-2025 is `2025.8.27.22.0.0.0`.
 */
export const zkMadridDate = (ddmmyyyy: string): string => {
  const match = /^(\d{2})(\d{2})(\d{4})$/.exec(ddmmyyyy)
  if (!match) throw new Error('Modelo 232: invalid date')
  const [, day, month, year] = match
  const utcMidnight = Date.UTC(Number(year), Number(month) - 1, Number(day))
  const madridHour = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Madrid',
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(utcMidnight),
  )
  const at = new Date(utcMidnight - madridHour * 3_600_000)
  return [
    at.getUTCFullYear(),
    at.getUTCMonth() + 1,
    at.getUTCDate(),
    at.getUTCHours(),
    0,
    0,
    0,
  ].join('.')
}
