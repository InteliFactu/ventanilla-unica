import type { HttpClient } from '../../http/types/HttpClient'
import { guardAct } from '../../write/guardAct'
import { buildRegistryBody } from './builders/buildRegistryBody'
import { saveRegistryRequest } from './fetchers/saveRegistryRequest'
import { signRegistryForm } from './fetchers/signRegistryForm'
import { uploadRegistryFile } from './fetchers/uploadRegistryFile'
import { mapRegistryAnswer } from './mappers/mapRegistryAnswer'
import { mapUploadToDocument } from './mappers/mapUploadToDocument'
import type { RegistryContent } from './types/RegistryContent'
import type { RegistrySubmitTarget } from './types/RegistrySubmitTarget'
import type { StaRegistryReceipt } from './types/StaRegistryReceipt'

/**
 * The write half, in the SPA's order: a draft save, the uploads, a draft save
 * listing them, the `sign` save that prepares the registry form, the form
 * signature, and the submission (`mode: ""`). Uploads go one at a time.
 * Only the submission registers, so only its failure leaves the outcome open.
 */
export const submitRegistryEntry = async (
  client: HttpClient,
  target: RegistrySubmitTarget,
  content: RegistryContent,
  paths: readonly string[],
): Promise<StaRegistryReceipt> => {
  const { portal, session, slot, identity } = target
  const { parties, data, apordoc, notificationEmail } = content
  const draft = { parties, data, apordoc }
  await saveRegistryRequest(
    client,
    session,
    buildRegistryBody(session, slot, { ...draft, documents: [] }, 'draft'),
  )
  const documents: Readonly<Record<string, unknown>>[] = []
  for (const path of paths) {
    // Sequential on purpose: the order is the attachment order.
    const upload = await uploadRegistryFile(client, session, slot, path)
    const description = content.descriptions?.[documents.length]
    documents.push(
      mapUploadToDocument(upload, documents.length, slot, description),
    )
  }
  await saveRegistryRequest(
    client,
    session,
    buildRegistryBody(session, slot, { ...draft, documents }, 'draft'),
  )
  const full = { ...draft, documents, notificationEmail }
  await saveRegistryRequest(
    client,
    session,
    buildRegistryBody(session, slot, full, 'sign'),
  )
  await signRegistryForm(client, session, identity)
  const submission = buildRegistryBody(session, slot, full, '')
  return guardAct(
    `${portal}: the entry may or may not be registered; check \`${portal} registros\` before filing it again`,
    async () =>
      mapRegistryAnswer(
        session.reference,
        await saveRegistryRequest(client, session, submission),
      ),
  )
}
