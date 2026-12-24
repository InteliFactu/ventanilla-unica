import type { DraftEvent } from '../types/DraftEvent'
import type { DraftSession } from '../types/DraftSession'

/** Send one ZK event to the simulator, with the next ZK-SID; any status but 200 is a failure. */
export const postDraftEvent = async (
  session: DraftSession,
  event: DraftEvent,
): Promise<string> => {
  session.sid += 1
  const response = await session.client.request(session.zkauUrl, {
    method: 'POST',
    form: {
      dtid: session.desktopId,
      cmd_0: event.cmd,
      ...(event.uuid === undefined ? {} : { uuid_0: event.uuid }),
      data_0: JSON.stringify(event.data),
    },
    headers: { 'ZK-SID': String(session.sid) },
    referer: session.pageUrl,
  })
  if (response.status !== 200)
    throw new Error(
      `AEAT: the form answered HTTP ${String(response.status)} to ${event.cmd}`,
    )
  return response.text
}
