import { htmlToText } from '../../../html/htmlToText'
import type { DocumentFilingReceipt } from '../types/DocumentFilingReceipt'

/**
 * Step 3, "Recibo de presentación". The registry entry prints its own `CSV:`
 * first; the `CSV=` links that follow include those of the supplied files, so
 * the label wins. Every value is read leniently and the caller keeps the page.
 */
export const parseFilingReceipt = (html: string): DocumentFilingReceipt => {
  const text = htmlToText(html)
  const csv =
    /\bCSV:\W*([A-Z0-9]{16})\b/.exec(text)?.[1] ??
    /CSV=([A-Z0-9]{16})/.exec(html)?.[1] ??
    /(?:C[oó]digo Seguro de Verificaci[oó]n|CSV)\W+([A-Z0-9]{16})\b/.exec(
      text,
    )?.[1]
  const registro =
    /(?:N[uú]mero de (?:registro|entrada|asiento registral)|Registro)\W+(?!\d{2}-\d{2}-\d{4}\b)(?=[A-Z][A-Z-]*\d|\d)([A-Z0-9-]{8,})/i.exec(
      text,
    )?.[1]
  const fecha =
    /(\d{2}[-/]\d{2}[-/]\d{4}(?: a las \d{2}:\d{2}(?::\d{2})?)?)/.exec(
      text,
    )?.[1]
  return { csv, registro, fecha }
}
