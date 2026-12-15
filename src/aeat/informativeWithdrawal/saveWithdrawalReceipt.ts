import type { HttpClient } from '../../http/types/HttpClient'
import { writeFilingFile } from '../documentFiling/writers/writeFilingFile'
import { fetchFilingPdf } from '../filings/fetchers/fetchFilingPdf'
import { parseCsvCode } from '../filings/parsers/parseCsvCode'
import type { WithdrawalQuery } from './types/WithdrawalQuery'
import type { WithdrawalReceipt } from './types/WithdrawalReceipt'

/**
 * Keep what the sede answered to the baja: its page as `.html` and, when it
 * carries a CSV, the justificante PDF that CSV resolves to. Nothing is
 * written without outDir.
 */
export const saveWithdrawalReceipt = async (
  client: HttpClient,
  query: WithdrawalQuery,
  answer: string,
  outDir: string | undefined,
): Promise<
  Pick<WithdrawalReceipt, 'csv' | 'justificantePath' | 'responsePath'>
> => {
  const csv = parseCsvCode(answer)
  if (outDir === undefined) return { csv }
  const stem = `aeat-baja-${query.modelo}-${query.ejercicio}-${query.justificante}`
  const responsePath = await writeFilingFile(outDir, `${stem}.html`, answer)
  if (csv === undefined) return { responsePath }
  return {
    csv,
    responsePath,
    justificantePath: await writeFilingFile(
      outDir,
      `${stem}-${csv}.pdf`,
      await fetchFilingPdf(client, csv),
    ),
  }
}
