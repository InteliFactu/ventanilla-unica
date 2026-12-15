import type { WithdrawalHeader } from '../types/WithdrawalHeader'

/**
 * Slice the type 1 record. Modelo, ejercicio, NIF and justificante sit at the
 * same columns in every informativa; the record count and the amount are
 * decoded only for the modelo 349 layout (columns 138-161, amount with two
 * decimals), and left out for any other modelo rather than guessed.
 */
export const parseWithdrawalHeader = (record: string): WithdrawalHeader => {
  const base = {
    modelo: record.slice(1, 4),
    ejercicio: record.slice(4, 8),
    nif: record.slice(8, 17).trim(),
    justificante: record.slice(107, 120),
  }
  if (base.modelo !== '349') return base
  const cents = record.slice(146, 161)
  return {
    ...base,
    registros: Number(record.slice(137, 146)),
    importe: `${String(Number(cents.slice(0, -2)))}.${cents.slice(-2)}`,
  }
}
