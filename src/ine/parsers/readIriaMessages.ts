import { unescapeHtml } from '../../html/unescapeHtml'
import type { IriaMessage } from '../types/IriaMessage'

/** The PrimeFaces message summaries (errors and confirmations) a page or partial response carries. */
export const readIriaMessages = (html: string): readonly IriaMessage[] =>
  [
    ...html.matchAll(
      /<span class="ui-messages-(error|info|warn)-summary">([^<]*)<\/span>/g,
    ),
  ]
    .map(([, severity, text]) => ({
      severity: severity as IriaMessage['severity'],
      text: unescapeHtml(text ?? '').trim(),
    }))
    .filter(({ text }) => text !== '')
