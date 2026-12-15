import type { FormFieldPair } from '../../census/types/FormFieldPair'
import type { WithdrawalPage } from '../types/WithdrawalPage'

/**
 * The signing form as the page script leaves it before the submit: the
 * three firma básica fields filled with the page's own identity (certificate
 * authentication, nothing signed locally), every other field untouched.
 */
export const withWithdrawalSignature = (
  page: WithdrawalPage,
): readonly FormFieldPair[] => {
  const overrides: Readonly<Record<string, string>> = {
    FIRNIF: page.signerNif,
    FIRNOMBRE: page.signerNombre,
    FIR: 'FirmaBasica',
  }
  return page.fields.map(([name, value]) => [name, overrides[name] ?? value])
}
