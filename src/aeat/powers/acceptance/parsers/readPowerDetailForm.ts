import { parseForms } from '../../../../html/parsers/parseForms'
import type { HtmlForm } from '../../../../html/types/HtmlForm'

/** The detail page's own form (the one carrying the power's `fReferencia`); undefined for any other page. */
export const readPowerDetailForm = (
  html: string,
  baseUrl: string,
  id: string,
): HtmlForm | undefined =>
  parseForms(html, baseUrl).find((form) => form.fields['fReferencia'] === id)
