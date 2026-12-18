import type { DraftEvent } from '../../selfAssessmentDraft/types/DraftEvent'

/** A typed value of one 232 form field, as the browser sends it on blur. */
export const change232 = (uuid: string, value: string): DraftEvent => ({
  cmd: 'onChange',
  uuid,
  data: { value, start: value.length },
})
