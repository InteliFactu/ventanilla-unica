/** The CSV file's bytes as text; refuses any encoding but UTF-8, which would lose the accented letters. */
export const decodeCsvText = (bytes: Uint8Array): string => {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch (error) {
    throw new Error(
      'modelo 190: the CSV is not UTF-8 text; export it again as "CSV UTF-8"',
      { cause: error },
    )
  }
}
