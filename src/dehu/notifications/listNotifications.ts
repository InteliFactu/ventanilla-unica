import type { HttpClient } from '../../http/types/HttpClient'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { readJwtUsername } from '../session/readJwtUsername'
import { fetchPendingNotifications } from './fetchers/fetchPendingNotifications'
import { fetchRealizedNotifications } from './fetchers/fetchRealizedNotifications'
import { mergeSweeps } from './mappers/mergeSweeps'
import type { ListQuery } from './types/ListQuery'
import type { NotificationListing } from './types/NotificationListing'
import type { NotificationSweep } from './types/NotificationSweep'

/**
 * Log in with the holder's certificate and list pending and/or realized DEHU
 * notifications. Read-only: it never opens (compareces) any of them.
 */
export const listNotifications = async (
  client: HttpClient,
  query: ListQuery,
): Promise<NotificationListing> => {
  const { state, year, expectedNif } = query
  if (state !== 'pending' && year === undefined)
    throw new Error('--year is required for state=realized or state=all')
  const authData = await loginWithCertificate(client)
  if (
    expectedNif !== undefined &&
    readJwtUsername(authData).toUpperCase() !== expectedNif.toUpperCase()
  )
    throw new Error('DEHU: the session belongs to a different holder')
  const sweeps: NotificationSweep[] = []
  if (state !== 'realized')
    sweeps.push(await fetchPendingNotifications(client, authData))
  if (state !== 'pending' && year !== undefined)
    sweeps.push(await fetchRealizedNotifications(client, authData, year))
  return { state, ...mergeSweeps(sweeps) }
}
