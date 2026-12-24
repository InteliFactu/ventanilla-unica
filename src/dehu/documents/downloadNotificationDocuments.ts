import type { HttpClient } from '../../http/types/HttpClient'
import { fetchRealizedNotifications } from '../notifications/fetchers/fetchRealizedNotifications'
import { assertSessionHolder } from '../session/assertSessionHolder'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { defaultSleep } from './defaultSleep'
import { downloadOneNotification } from './downloadOneNotification'
import { failedDocumentHint } from './mappers/failedDocumentHint'
import type { DocumentsQuery } from './types/DocumentsQuery'
import type { DocumentsResult } from './types/DocumentsResult'
import type { DownloadedDocument } from './types/DownloadedDocument'
import type { Sleep } from './types/Sleep'

/**
 * Download the document and the voucher of the year's realized notifications
 * (optionally only the identifiers asked for) into `outDir`. Realized means
 * already compareced, expired, rejected or served by edict: reading their
 * files changes nothing. Pending notifications are never touched. One and a
 * half seconds separate one notification from the next, as the portal's rate
 * limit demands.
 */
export const downloadNotificationDocuments = async (
  client: HttpClient,
  query: DocumentsQuery,
  outDir: string,
  sleep: Sleep = defaultSleep,
): Promise<DocumentsResult> => {
  const pacingMs = 1_500
  const authData = await loginWithCertificate(client)
  assertSessionHolder(authData, query.expectedNif)
  const realized = await fetchRealizedNotifications(
    client,
    authData,
    query.year,
    query.collection,
  )
  const wanted = query.ids === undefined ? undefined : new Set(query.ids)
  const selected = realized.notifications.filter(
    (notification) => wanted === undefined || wanted.has(notification.id),
  )
  const notes = [
    'reads realized notifications or communications only; none is opened',
  ]
  if (realized.skipped !== undefined)
    notes.push(
      `${String(realized.skipped)} item(s) of the year's list could not be read and were not downloaded`,
    )
  const downloaded: DownloadedDocument[] = []
  for (const [index, notification] of selected.entries()) {
    const reference = notification.reference
    if (reference === undefined) {
      notes.push(`${notification.id}: no sent reference, skipped`)
      continue
    }
    if (index > 0) await sleep(pacingMs)
    const result = await downloadOneNotification(
      { client, authData, collection: query.collection },
      { id: notification.id, reference },
      outDir,
      sleep,
    )
    downloaded.push(result)
    const hint = failedDocumentHint(notification.issuer, result.files)
    if (hint !== undefined) notes.push(`${notification.id}: ${hint}`)
  }
  if (wanted !== undefined && selected.length < wanted.size)
    notes.push(
      `${String(wanted.size - selected.length)} requested identifier(s) not among the year's items`,
    )
  return { year: query.year, requested: selected.length, downloaded, notes }
}
