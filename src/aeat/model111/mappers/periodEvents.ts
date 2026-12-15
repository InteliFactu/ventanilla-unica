import { findWidgetUuid } from '../../taxAddress/parsers/findWidgetUuid'
import { periodLabel } from '../parsers/periodLabel'
import type { FormEvent } from '../types/FormEvent'
import { change111 } from './change111'

export const periodEvents = (html: string, period: string): FormEvent[] => {
  const label = periodLabel(period)
  const item = [
    ...html.matchAll(/'zul.inp.Comboitem','(\w+)',\{label:'([^']+)'/gu),
  ].find((match) => match[2] === label)?.[1]
  if (!item) throw new Error('AEAT: missing period')
  return [
    change111(html, 'T1_PERIODO', label),
    [
      findWidgetUuid([html], 'T1_PERIODO'),
      'onSelect',
      { items: [item], reference: item },
    ],
  ]
}
