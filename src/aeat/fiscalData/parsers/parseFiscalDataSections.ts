import { readAttribute } from '../../../html/readAttribute'
import { unescapeHtml } from '../../../html/unescapeHtml'
import { parseTableRowCells } from '../../debts/parsers/parseTableRowCells'
import type { FiscalDataSection } from '../types/FiscalDataSection'

/** Every titled table of the page. Its first row with cells is the header. */
export const parseFiscalDataSections = (
  html: string,
): readonly FiscalDataSection[] =>
  [...html.matchAll(/<table\b([^>]*)>([\s\S]*?)<\/table\s*>/gi)].flatMap(
    ([, attributes = '', inner = '']) => {
      const title = readAttribute(attributes, 'title')
      if (!title) return []
      const [columns = [], ...rows] = parseTableRowCells(inner).filter(
        (cells) => cells.some((cell) => cell !== ''),
      )
      return [{ title: unescapeHtml(title), columns, rows }]
    },
  )
