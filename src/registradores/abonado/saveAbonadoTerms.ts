import type { HttpClient } from '../../http/types/HttpClient'
import { writeFilingFiles } from '../../rolece/filing/writeFilingFiles'
import { registradoresUrls } from '../session/registradoresUrls'
import { extractPdfText } from './extractPdfText'
import { fetchTerms } from './fetchers/fetchTerms'
import { readWalletTerms } from './parsers/readWalletTerms'
import type { SavedTerms } from './types/SavedTerms'

/**
 * Download the terms, read the wallet clauses (section 11.7) from their text
 * and, with `--out`, keep the PDF and its text next to each other.
 */
export const saveAbonadoTerms = async (
  client: HttpClient,
  outDir: string | undefined,
  stem: string,
): Promise<SavedTerms> => {
  const pdf = await fetchTerms(client)
  const text = await extractPdfText(pdf)
  const saved = outDir
    ? await writeFilingFiles(outDir, stem, {
        '-terminos.pdf': pdf,
        '-terminos.txt': text === undefined ? undefined : Buffer.from(text),
      })
    : { written: [], failed: [] }
  return {
    url: registradoresUrls.terms,
    files: saved.written,
    wallet: text === undefined ? {} : readWalletTerms(text),
    failed: saved.failed,
  }
}
