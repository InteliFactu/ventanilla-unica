import type { DraftSession } from '../../selfAssessmentDraft/types/DraftSession'
import type { FormEvent } from '../types/FormEvent'

/** One ZK request per change group. Never retry a failed desktop. */
export const post111Events = async (
  session: DraftSession,
  events: readonly FormEvent[],
): Promise<string> => {
  const form: Record<string, string> = { dtid: session.desktopId }
  for (const [index, [uuid, cmd, data]] of events.entries()) {
    const suffix = String(index)
    form['cmd_' + suffix] = cmd
    form['uuid_' + suffix] = uuid
    form['data_' + suffix] = JSON.stringify(data)
  }
  session.sid += 1
  const response = await session.client.request(session.zkauUrl, {
    method: 'POST',
    form,
    headers: {
      Origin: session.baseUrl,
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      'ZK-SID': String(session.sid),
    },
    referer: session.pageUrl,
  })
  if (
    response.status !== 200 ||
    !response.text.includes('"rs"') ||
    /timeout\.html|"redirect"|"alert"|"wrongValue"/.test(response.text)
  )
    throw new Error('AEAT: OV17 rejected the event or the session expired')
  return response.text
}
