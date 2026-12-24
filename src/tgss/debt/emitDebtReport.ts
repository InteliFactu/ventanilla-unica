import type { HttpClient } from '../../http/types/HttpClient'
import { driveProsaEmission } from '../prosa/fetchers/driveProsaEmission'
import type { ProsaSession } from '../session/types/ProsaSession'
import { debtReportCertificado } from './mappers/debtReportCertificado'
import type { DebtReportKind } from './types/DebtReportKind'
import type { EmitDebtReportOutcome } from './types/EmitDebtReportOutcome'

/**
 * Emit the "informe de deuda" of the holder (AECPSED1 option 7, or 6 for
 * the total-only report). The portal answers a message instead of a
 * document when it finds no debt, which is the `hasDebt: false` branch; any
 * other message is a refusal that proves nothing about the debt.
 */
export const emitDebtReport = async (
  client: HttpClient,
  session: ProsaSession,
  kind: DebtReportKind = 'detallado',
): Promise<EmitDebtReportOutcome> => {
  const outcome = await driveProsaEmission(
    client,
    session,
    debtReportCertificado[kind],
  )
  if (outcome.issued) return { hasDebt: true, xml: outcome.xml }
  if (!/NO SE HA ENCONTRADO DEUDA/i.test(outcome.message))
    throw new Error(
      `TGSS: the debt report was refused, so the debt is unknown: ${outcome.message}`,
    )
  return { hasDebt: false, message: outcome.message }
}
