/** A synthetic type 1 record of a modelo 349 (500 columns), with the columns the baja page echoes. */
export const withdrawalRecord = (justificante = '3490000100001'): string =>
  (
    '13492026B00000000' +
    'EMPRESA DE PRUEBA SL'.padEnd(40) +
    ''.padEnd(50) +
    justificante +
    '  ' +
    '0'.repeat(13) +
    '1T' +
    '000000002' +
    '000000000016300'
  ).padEnd(500)
