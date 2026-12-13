import { htmlToText } from '../../../html/htmlToText'
import { readInputValueById } from '../../../html/parsers/readInputValueById'
import { selectOptionValues } from '../selectors/selectOptionValues'
import type { AntecedentesPenalesForm } from '../types/AntecedentesPenalesForm'

/** Read step 1 of the antecedentes penales request; any other page is an error, not an empty form. */
export const parseAntecedentesForm = (
  html: string,
): AntecedentesPenalesForm => {
  const tasaEuros = readInputValueById(html, 'tasa')
  const holder = readInputValueById(html, 'strDatosPersonales')
  if (!html.includes('form_paso1') || tasaEuros === null || holder === null)
    throw new Error(
      'Justicia: the antecedentes penales request form did not open',
    )
  return {
    holder: htmlToText(holder).replaceAll('&deg;', 'º'),
    tasaEuros,
    paymentTypes: selectOptionValues(html, 'cboTipoPago'),
    finalidades: selectOptionValues(html, 'solicitante.datosBBDD.dsFinalidad'),
  }
}
