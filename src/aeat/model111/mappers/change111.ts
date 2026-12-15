import { findWidgetUuid } from '../../taxAddress/parsers/findWidgetUuid'
import type { FormEvent } from '../types/FormEvent'

export const change111 = (
  html: string,
  id: string,
  value: string,
): FormEvent => [
  findWidgetUuid([html], id),
  'onChange',
  { value, start: value.length },
]
