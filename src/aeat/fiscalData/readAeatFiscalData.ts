import type { HttpClient } from '../../http/types/HttpClient'
import { openAeatSession } from '../session/openAeatSession'
import { fetchFiscalDataPage } from './fetchers/fetchFiscalDataPage'
import { parseFiscalDataSections } from './parsers/parseFiscalDataSections'
import type { FiscalDataReport } from './types/FiscalDataReport'
import { writeFiscalDataPage } from './writeFiscalDataPage'

/**
 * What the Agencia Tributaria holds on an entity for one ejercicio: the income
 * that customers declared (347 and SII), subsidies, and its own 190 and 390.
 */
export const readAeatFiscalData = async (
  client: HttpClient,
  nif: string,
  ejercicio: string,
  outDir: string | undefined,
): Promise<FiscalDataReport> => {
  await openAeatSession(client)
  const page = await fetchFiscalDataPage(client, nif, ejercicio)
  return {
    nif,
    ejercicio,
    sections: parseFiscalDataSections(page.text),
    file: outDir
      ? await writeFiscalDataPage(outDir, nif, ejercicio, page.body)
      : undefined,
    notes: [
      'a customer who is missing here may have declared late or below the 347 threshold; absence is not proof',
      'SII amounts are bases without VAT; 347 amounts include it',
      'what suppliers declared is not part of this page',
    ],
  }
}
