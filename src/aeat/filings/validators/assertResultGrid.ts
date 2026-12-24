/**
 * Refuse a search answer without rows that does not carry the result grid
 * either. The answer to a search with no results has not been captured, so
 * anything else cannot be read as "nothing filed".
 */
export const assertResultGrid = (answer: string): void => {
  if (!/'zul\.(?:grid|sel)\.|itemsInvalid_/.test(answer))
    throw new Error(
      'AEAT: the search answered without its result list; this does not mean nothing was filed. Check "Consulta de declaraciones presentadas" in the sede',
    )
}
