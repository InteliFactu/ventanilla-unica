import { failedDocumentHint } from '../documents/mappers/failedDocumentHint'
import type { Sleep } from '../documents/types/Sleep'
import { downloadAcceptedNotification } from './downloadAcceptedNotification'
import { reauthenticateForAppearance } from './reauthenticateForAppearance'
import { sendAcceptance } from './sendAcceptance'
import type { AppearanceOutcome } from './types/AppearanceOutcome'
import type { AppearanceSession } from './types/AppearanceSession'
import type { ReferencedNotification } from './types/ReferencedNotification'

/**
 * Re-authenticate, accept one pending notification and, with `outDir`, save
 * its act and acuse. A refusal or a lost answer is reported, not thrown, so
 * the other requested notifications still get their turn.
 */
export const acceptOneNotification = async (
  session: AppearanceSession,
  notification: ReferencedNotification,
  outDir: string | undefined,
  sleep: Sleep,
): Promise<AppearanceOutcome> => {
  const { id, reference, subject, issuer, expiresAt } = notification
  const base = { id, reference, subject, issuer, expiresAt }
  const bearer = await reauthenticateForAppearance(session, reference)
  const sent = await sendAcceptance(session.client, bearer, reference)
  if (sent.accepted !== true || outDir === undefined)
    return { ...base, ...sent }
  const saved = await downloadAcceptedNotification(
    { client: session.client, authData: bearer },
    { id, reference },
    outDir,
    sleep,
  )
  const hint = failedDocumentHint(issuer, saved.files ?? [])
  return { ...base, ...sent, ...saved, hint }
}
