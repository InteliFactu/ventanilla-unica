/**
 * The receipt number of a MisPagos row. An autoliquidación prints `-`; its
 * number is then the first 13 characters of the NRC, which is what the other
 * rows print. Without an NRC the cell is kept as printed.
 */
export const justificanteFromCell = (
  cell: string,
  nrc: string | undefined,
): string => {
  const justificanteLength = 13
  if (nrc === undefined || /^\w{13}$/.test(cell)) return cell
  return nrc.slice(0, justificanteLength)
}
