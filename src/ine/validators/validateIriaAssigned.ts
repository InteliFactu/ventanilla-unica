import type { HttpResponse } from '../../http/types/HttpResponse'
import { readIriaMessages } from '../parsers/readIriaMessages'

/**
 * The message texts of an assignment IRIA confirmed. Only an error message
 * proves a refusal; any other answer without a confirmation throws `advice`.
 */
export const validateIriaAssigned = (
  answer: HttpResponse,
  advice: string,
): readonly string[] => {
  const messages =
    answer.status === 200 && answer.text.includes('<partial-response')
      ? readIriaMessages(answer.text)
      : []
  const texts = messages.map(({ text }) => text)
  const confirmed = messages.some(({ severity }) => severity === 'info')
  const refused = messages.some(({ severity }) => severity === 'error')
  if (confirmed && !refused) return texts
  if (refused && !confirmed)
    throw new Error(`IRIA did not assign the survey: ${texts.join(' ')}`)
  throw new Error(
    `${advice} (cause: HTTP ${String(answer.status)}, ${texts.join(' ') || 'no confirmation in the answer'})`,
  )
}
