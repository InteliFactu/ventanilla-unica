/** Whether the bytes signing appended after `originalLength` carry a stamp: only a stamp writes a form XObject. */
export const hasDrawnStamp = (
  signed: Buffer,
  originalLength: number,
): boolean => signed.subarray(originalLength).includes('/Subtype /Form')
