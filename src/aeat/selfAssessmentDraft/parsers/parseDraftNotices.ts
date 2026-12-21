import { unescapeZkLabel } from '../../filings/mappers/unescapeZkLabel'
import { draftNoticeKind } from '../mappers/draftNoticeKind'
import type { DraftNotice } from '../types/DraftNotice'

/**
 * The "Errores y avisos" rows of an import answer: each `lineasTablaErrores`
 * row carries an icon tooltip, then line, code and description: labels,
 * or, in the 303 form as seen on 2026-12-21, a description in an `Html`
 * widget's `content`.
 */
export const parseDraftNotices = (answer: string): DraftNotice[] =>
  answer
    .split("zclass:'lineasTablaErrores'")
    .slice(1)
    .flatMap((row) => {
      const tooltip = /tooltiptext:'([^']+)'/.exec(row)?.[1] ?? ''
      const values = [
        ...row.matchAll(
          /(?:Label','\w+',\{[^}]*?value|Html','\w+',\{[^}]*?content):'((?:[^'\\]|\\.)*)'/g,
        ),
      ].map((match) => unescapeZkLabel(match[1] ?? '').replaceAll('\\"', '"'))
      const [line, code, description] = values
      if (line === undefined || code === undefined || description === undefined)
        return []
      return [{ kind: draftNoticeKind(tooltip), line, code, description }]
    })
