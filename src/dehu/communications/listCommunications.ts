import type { HttpClient } from '../../http/types/HttpClient'
import { communicationsCollection } from '../api/communicationsCollection'
import { fetchRealizedNotifications } from '../notifications/fetchers/fetchRealizedNotifications'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { readJwtUsername } from '../session/readJwtUsername'
import type { CommunicationListing } from './types/CommunicationListing'
import type { CommunicationsQuery } from './types/CommunicationsQuery'

/**
 * Log in with the holder's certificate and list the year's DEHU
 * communications (comunicaciones): plain informative acts, such as an
 * embargo lift, that never appear among the notifications. Read-only.
 */
export const listCommunications = async (
  client: HttpClient,
  query: CommunicationsQuery,
): Promise<CommunicationListing> => {
  const authData = await loginWithCertificate(client)
  if (
    query.expectedNif !== undefined &&
    readJwtUsername(authData).toUpperCase() !== query.expectedNif.toUpperCase()
  )
    throw new Error('DEHU: the session belongs to a different holder')
  const sweep = await fetchRealizedNotifications(
    client,
    authData,
    query.year,
    communicationsCollection,
  )
  const communications = sweep.notifications.map((item) => ({
    ...item,
    kind: 'communication' as const,
  }))
  return {
    year: query.year,
    communications,
    count: communications.length,
    pages: sweep.pages,
    ...(sweep.skipped !== undefined && { skipped: sweep.skipped }),
  }
}
