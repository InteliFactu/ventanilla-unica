import { parseForms } from '../../html/parsers/parseForms'
import type { HtmlForm } from '../../html/types/HtmlForm'
import { parsePaymentAlerts } from '../accountPayment/parsers/parsePaymentAlerts'
import { debitUrl } from './debitUrl'

/** The period selector posts to a different form. Never replay a final step for validation. */
export const parseDebitForm = (html: string, step: '1' | '4'): HtmlForm => {
  const alerts = parsePaymentAlerts(html)
  if (alerts.length) throw new Error(alerts.join(' | '))
  const forms = parseForms(html, debitUrl).filter(
    (form) => form.action === debitUrl,
  )
  const form = forms[0]
  if (
    !form ||
    forms.length !== 1 ||
    form.fields['fAccion'] !== step ||
    form.fields['idcodOpe'] !== '001' ||
    form.fields['mov'] !== '01'
  )
    throw new Error('Unexpected AEAT debit form')
  return form
}
