/** A 17-digit amount in cents of the 232 file (`00000000000950000`) as the form types it (`9500,00`). */
export const euros232 = (digits: string): string => {
  if (!/^\d{17}$/.test(digits)) throw new Error('Modelo 232: invalid amount')
  const cents = String(Number(digits)).padStart(3, '0')
  return `${cents.slice(0, -2)},${cents.slice(-2)}`
}
