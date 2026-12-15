import { htmlToText } from '../../../html/htmlToText'
import type { WithdrawalPage } from '../types/WithdrawalPage'
import { parseWithdrawalFields } from './parseWithdrawalFields'
import { parseWithdrawalHeader } from './parseWithdrawalHeader'

/**
 * BajaDeclaracionO: the expediente, its state, the type 1 record being
 * withdrawn (`det_ini`), the firma básica identity the page script would
 * fill in (`_fbNif`, `_fbNombre`) and the fields of the signing form.
 */
export const parseWithdrawalPage = (html: string): WithdrawalPage => {
  const fields = parseWithdrawalFields(html)
  const field = (name: string): string =>
    fields.find(([key]) => key === name)?.[1] ?? ''
  const estado =
    /Estado:<\/strong>(?:&nbsp;|\s)*<span[^>]*>([^<]*)<\/span>/i.exec(html)?.[1]
  return {
    expediente: field('CODEXPED'),
    estado: htmlToText(estado ?? ''),
    periodo:
      /name=['"]periodo['"]\s+value=['"]([^'"]*)['"]/.exec(html)?.[1] ?? '',
    signerNif: /var _fbNif\s*=\s*"([^"]*)"/.exec(html)?.[1] ?? '',
    signerNombre: /var _fbNombre\s*=\s*"([^"]*)"/.exec(html)?.[1] ?? '',
    header: parseWithdrawalHeader(field('det_ini')),
    fields,
  }
}
