import type { HttpClient } from '../../../http/types/HttpClient'
import { fetchStaPadronCertificate } from './fetchers/fetchStaPadronCertificate'
import { parseStaFormHiddenFields } from './parsers/parseStaFormHiddenFields'
import { readStaPadronCertificatePlan } from './readStaPadronCertificatePlan'
import type { StaPadronCertificateResult } from './types/StaPadronCertificateResult'
import type { StaPadronCertificateType } from './types/StaPadronCertificateType'
import { writeStaPadronCertificatePdf } from './writers/writeStaPadronCertificatePdf'

/**
 * Plan, or with `confirmed` issue, one padrón certificate at the Ayuntamiento
 * de Cáceres. The plan only reads the padrón page and prints what it would
 * request; only `confirmed` sends the request that issues the PDF.
 */
export const issueStaPadronCertificate = async (
  client: HttpClient,
  type: StaPadronCertificateType,
  confirmed: boolean,
  outDir: string | undefined,
): Promise<StaPadronCertificateResult> => {
  const { html, origin, ...plan } = await readStaPadronCertificatePlan(
    client,
    type,
  )
  if (!confirmed)
    return {
      ...plan,
      confirmed,
      notes: [
        'plan only: nothing was requested; --confirmar si issues the PDF (the request is derived from the page script and untested live)',
        'whether a certificate lists the other residents follows its name on the page (colectivo does), not a field the sede states',
      ],
    }
  const pdf = await fetchStaPadronCertificate(
    client,
    origin,
    parseStaFormHiddenFields(html),
    plan.code,
  )
  return {
    ...plan,
    confirmed,
    pdfPath:
      outDir === undefined
        ? undefined
        : await writeStaPadronCertificatePdf(outDir, type, pdf),
    bytes: pdf.length,
    notes: [
      'issued with --confirmar si; the request is derived from the page script',
    ],
  }
}
