import { describe, expect, it } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import type { HttpResponse } from '../../http/types/HttpResponse'
import { registradoresJsonResponse } from '../fixtures/registradoresJsonResponse'
import { registradoresNotificationItem } from '../fixtures/registradoresNotificationItem'
import { registradoresNotificationsPages } from '../fixtures/registradoresNotificationsPages'
import { appearAtRegistradoresNotification } from './appearAtRegistradoresNotification'

const accepted = {
  ...registradoresNotificationItem,
  estado: 'NOTIFICADA',
  links: [{ rel: 'contenido' }],
}
const listing = (item: typeof accepted): HttpResponse =>
  registradoresJsonResponse({ elementos: [item] })
const page = htmlResponse('https://sede.registradores.org/sede/', '<p/>')
const acceptances = (client: ReturnType<typeof scriptedClient>): unknown[] =>
  client.request.mock.calls.filter(([url]) => url.endsWith('/aceptacion'))

describe('appearAtRegistradoresNotification', () => {
  it('never accepts without confirmation', async () => {
    const client = scriptedClient(
      ...registradoresNotificationsPages(registradoresNotificationItem),
    )
    const result = await appearAtRegistradoresNotification(client, {
      id: 'pending-1',
      confirm: false,
    })
    expect(result.executed).toBe(false)
    expect(client.request.mock.calls).toHaveLength(8)
    expect(acceptances(client)).toHaveLength(0)
  })

  it('identifies again, accepts once and confirms it in the listing', async () => {
    const client = scriptedClient(
      ...registradoresNotificationsPages(registradoresNotificationItem),
      page,
      page,
      registradoresJsonResponse({ estado: 'OK' }),
      listing(accepted),
    )
    const result = await appearAtRegistradoresNotification(client, {
      id: 'pending-1',
      confirm: true,
    })
    expect(result.receipt?.notification.state).toBe('NOTIFICADA')
    expect(client.request.mock.calls[9]?.[0]).toContain('end-notificacion')
    expect(acceptances(client)).toHaveLength(1)
  })

  it('refuses one that is not pending before any act', async () => {
    const client = scriptedClient(...registradoresNotificationsPages(accepted))
    await expect(
      appearAtRegistradoresNotification(client, {
        id: 'pending-1',
        confirm: true,
      }),
    ).rejects.toThrow('is not pending for the acting user (state NOTIFICADA)')
    expect(acceptances(client)).toHaveLength(0)
  })

  it('throws what the sede refuses, and an acceptance the listing does not show', async () => {
    const start = [
      ...registradoresNotificationsPages(registradoresNotificationItem),
      page,
      page,
    ]
    const request = { id: 'pending-1', confirm: true }
    await expect(
      appearAtRegistradoresNotification(
        scriptedClient(
          ...start,
          registradoresJsonResponse({ estado: 'KO', descripcionError: 'E1' }),
        ),
        request,
      ),
    ).rejects.toThrow('the sede refused the acceptance: E1')
    await expect(
      appearAtRegistradoresNotification(
        scriptedClient(
          ...start,
          registradoresJsonResponse({}),
          listing(registradoresNotificationItem as typeof accepted),
        ),
        request,
      ),
    ).rejects.toThrow('the listing says PENDIENTE')
  })

  it('says the outcome is unknown when the answer to the acceptance is lost', async () => {
    const client = scriptedClient(
      ...registradoresNotificationsPages(registradoresNotificationItem),
      page,
      page,
    )
    client.request.mockRejectedValue(new Error('socket hang up'))
    await expect(
      appearAtRegistradoresNotification(client, {
        id: 'pending-1',
        confirm: true,
      }),
    ).rejects.toThrow(
      /pending-1 may or may not have been accepted.*before trying again.*socket hang up/,
    )
    expect(acceptances(client)).toHaveLength(1)
  })

  it('says the acceptance was sent when the listing after it fails', async () => {
    const client = scriptedClient(
      ...registradoresNotificationsPages(registradoresNotificationItem),
      page,
      page,
      registradoresJsonResponse({ estado: 'OK' }),
      page,
    )
    await expect(
      appearAtRegistradoresNotification(client, {
        id: 'pending-1',
        confirm: true,
      }),
    ).rejects.toThrow(/the acceptance of pending-1 was sent.*before trying/)
    expect(acceptances(client)).toHaveLength(1)
  })
})
