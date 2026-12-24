import { parsePresenvaliPayload } from '../../taxAddress/parsers/parsePresenvaliPayload'
import type { DraftSession } from '../types/DraftSession'
import type { SentAnswers } from '../types/SentAnswers'
import { postDraftEvent } from './postDraftEvent'
import { pressDraftButton } from './pressDraftButton'

/**
 * THE ACT: press the dialog's "Firmar y Enviar" (`btnAceptarEnvio`), which
 * files the declaration with the client certificate; then echo the
 * desktop-level `onPresenvali` the page script sends, when the answer asks for
 * it, which renders the receipt. Never retry after `btnAceptarEnvio`: each
 * retry files the declaration again. A failed echo is returned with the first
 * answer, which may be the only evidence of the filing.
 */
export const signAndSend = async (
  session: DraftSession,
  acceptUuid: string,
): Promise<SentAnswers> => {
  const accepted = await pressDraftButton(session, acceptUuid)
  if (!accepted.includes("'onPresenvali'")) return { answers: [accepted] }
  try {
    const presented = await postDraftEvent(session, {
      cmd: 'onPresenvali',
      data: { '': [parsePresenvaliPayload(accepted)] },
    })
    return { answers: [accepted, presented] }
  } catch (error) {
    return { answers: [accepted], problem: String(error) }
  }
}
