import type { WithdrawalPage } from '../types/WithdrawalPage'
import type { WithdrawalQuery } from '../types/WithdrawalQuery'
import { checkWithdrawalEstado } from './checkWithdrawalEstado'

/**
 * The page must withdraw exactly the declaration asked for: the record it
 * would send back carries the same modelo, ejercicio, NIF and justificante,
 * it belongs to the expediente read from the list, and the signing form is
 * the one that performs the baja.
 */
export const checkWithdrawalPage = (
  page: WithdrawalPage,
  query: WithdrawalQuery,
  expediente: string,
): void => {
  const { header } = page
  const checks: readonly (readonly [string, string, string])[] = [
    ['modelo', header.modelo, query.modelo],
    ['ejercicio', header.ejercicio, query.ejercicio],
    ['NIF', header.nif, query.nif],
    ['justificante', header.justificante, query.justificante],
    ['expediente', page.expediente, expediente],
  ]
  const mismatches = checks.filter(([, found, wanted]) => found !== wanted)
  if (mismatches.length > 0)
    throw new Error(
      `AEAT: the baja page does not match the request (${mismatches
        .map(([name, found, wanted]) => `${name} ${found} instead of ${wanted}`)
        .join('; ')}); nothing is done`,
    )
  if (page.fields.find(([name]) => name === 'ACCION')?.[1] !== 'FIRMAR')
    throw new Error('AEAT: the baja page has no FIRMAR form; nothing is done')
  checkWithdrawalEstado(page.estado, query.justificante)
}
