/** The 13-digit número identificativo of a declaration: 190, the year, then a sequence that follows the previous one of the same year. */
export const declarationNumber = (
  ejercicio: string,
  previous?: string,
): string => {
  const prefix = `190${ejercicio}`
  const sequence =
    previous?.startsWith(prefix) === true && /^\d{6}$/.test(previous.slice(7))
      ? Number(previous.slice(7)) + 1
      : 1
  return `${prefix}${String(sequence).padStart(6, '0')}`
}
