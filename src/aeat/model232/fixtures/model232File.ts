/** A synthetic modelo 232 export of the AEAT web form with two operations, in its fixed-width layout. */
export const model232File = (): string => {
  const pad = (text: string, length: number): string => text.padEnd(length)
  const slot = (nif: string, fj: string, name: string, tail: string): string =>
    pad(nif, 15) + fj + pad(name, 80) + tail
  const body =
    '  ' +
    pad('B12345674TEST SL', 89) +
    '20250A3010120253112202590020000' +
    pad('', 10) +
    slot('E12345678', 'O', 'OTRA ENTIDAD ESPJ', 'G1006P1F00000000001234567') +
    slot(
      '12345678Z',
      'F',
      'APELLIDO APELLIDO NOMBRE',
      'A1005I1F00000000000010000',
    ) +
    pad('', 226)
  return `<T232020250A0000><AUX>${pad('', 300)}</AUX><T23201000>${body}</T23201000></T232020250A0000>`
}
