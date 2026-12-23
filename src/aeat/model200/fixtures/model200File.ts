/** A synthetic modelo 200 file of a test company, with the AEAT's reserved field holding `reference`. */
export const model200File = (reference = '', nif = 'B12345674'): string => {
  const page =
    `<T20001000> N${nif}${'TEST SL'.padEnd(80)}20250A2025010120251231`.padEnd(
      243,
    ) + reference.padEnd(41)
  return `<T200020250A0000><AUX></AUX>${page}</T20001000></T200020250A0000>`
}
