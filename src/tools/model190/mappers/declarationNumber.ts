/** The 13-digit número identificativo of a declaration: 190, the year, then a sequence. */
export const declarationNumber = (
  ejercicio: string,
  previous?: string,
): string =>
  previous === undefined || previous === `190${ejercicio}000002`
    ? `190${ejercicio}000001`
    : `190${ejercicio}000002`
