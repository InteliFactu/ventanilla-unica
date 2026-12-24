import type { HttpClient } from '../../http/types/HttpClient'
import { keepAfterAct } from '../../write/keepAfterAct'
import { writeNewFile } from '../../write/writeNewFile'
import { fetchFilingPdf } from '../filings/fetchers/fetchFilingPdf'
import { parseCsvCode } from '../filings/parsers/parseCsvCode'
import type { WithdrawalQuery } from './types/WithdrawalQuery'
import type { WithdrawalReceipt } from './types/WithdrawalReceipt'

/**
 * Keep what the sede answered to the baja: its page as `.html` and, when it
 * carries a CSV, the justificante PDF that CSV resolves to. Nothing is
 * written without outDir, and a failed save never hides the CSV.
 */
export const saveWithdrawalReceipt = async (
  client: HttpClient,
  query: WithdrawalQuery,
  answer: string,
  outDir: string | undefined,
): Promise<Omit<WithdrawalReceipt, 'estadoBefore' | 'estadoAfter'>> => {
  const csv = parseCsvCode(answer)
  if (outDir === undefined) return { csv }
  const stem = `aeat-baja-${query.modelo}-${query.ejercicio}-${query.justificante}`
  const page = await keepAfterAct(async () => ({
    responsePath: await writeNewFile(outDir, `${stem}.html`, answer),
  }))
  if (csv === undefined) return page
  const pdf = await keepAfterAct(async () => ({
    justificantePath: await writeNewFile(
      outDir,
      `${stem}-${csv}.pdf`,
      await fetchFilingPdf(client, csv),
    ),
  }))
  return { csv, ...page, ...pdf }
}
