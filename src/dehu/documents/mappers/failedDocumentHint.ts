import { notificationSourceFromIssuer } from '../../notifications/mappers/notificationSourceFromIssuer'
import type { DownloadedFile } from '../types/DownloadedFile'

/**
 * Where to get an act DEHU did not serve. Seen with the AEAT: accepted at DEHU,
 * the document failed and the AEAT's own sede kept the notification as pending
 * until it was opened there too.
 */
export const failedDocumentHint = (
  issuer: string,
  files: readonly DownloadedFile[],
): string | undefined =>
  notificationSourceFromIssuer(issuer) === 'aeat' &&
  files.some((file) => file.kind === 'document' && file.status !== 'saved')
    ? "DEHU did not serve the act of this AEAT notification; the AEAT's own sede may still list it as pending: check it with `aeat comparecer`, which saves the act there"
    : undefined
