import type { FormEvent } from '../types/FormEvent'
import { change111 } from './change111'

export const groupEvents = (
  html: string,
  group: string,
  first: number,
): FormEvent[] =>
  group
    .split('/')
    .flatMap((value, index) =>
      value === '0' || value === '0,00'
        ? []
        : [change111(html, 'T010000' + String(first + index), value)],
    )
