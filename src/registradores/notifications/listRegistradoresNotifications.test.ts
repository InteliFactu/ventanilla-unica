import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { registradoresJsonResponse } from '../fixtures/registradoresJsonResponse'
import { registradoresNotificationItem } from '../fixtures/registradoresNotificationItem'
import { registradoresNotificationsPages } from '../fixtures/registradoresNotificationsPages'
import { listRegistradoresNotifications } from './listRegistradoresNotifications'

const readable = {
  ...registradoresNotificationItem,
  id: 'read-1',
  tipo: 'COMR',
  estado: 'NOTIFICADA',
  links: [{ rel: 'contenido' }],
}

describe('listRegistradoresNotifications', () => {
  let outDir = ''
  beforeEach(async () => {
    outDir = await mkdtemp(join(tmpdir(), 'registradores-'))
  })
  afterEach(async () => {
    await rm(outDir, { recursive: true })
  })

  it('acts as the user with pending notifications and names the kind', async () => {
    const client = scriptedClient(
      ...registradoresNotificationsPages(registradoresNotificationItem),
    )
    const result = await listRegistradoresNotifications(client, {})
    expect(result.actingAs).toBe('cuenta')
    expect(result.notifications[0]).toMatchObject({
      kindName: 'Resolución: inscripción total',
      canAccept: true,
      hasContent: false,
    })
    expect(client.request.mock.calls[4]?.[1]?.body).toBe(
      '{"selectedValue":"account","selectedValueId":"00000000T","isSporadic":false}',
    )
  })

  it('downloads only what is readable and never opens a pending one', async () => {
    const client = scriptedClient(
      ...registradoresNotificationsPages(
        registradoresNotificationItem,
        readable,
      ),
      registradoresJsonResponse({
        documentos: [{ idDocumento: 'doc-1', nombre: '../ASIENTO.pdf' }],
      }),
      htmlResponse('https://sede.registradores.org/f', '%PDF-1.4 x'),
    )
    const result = await listRegistradoresNotifications(client, { outDir })
    expect(result.downloads).toHaveLength(1)
    expect(result.downloads?.[0]?.errors).toEqual([])
    const path = result.downloads?.[0]?.files[0]?.path ?? ''
    expect(path.startsWith(join(outDir, 'read-1_1_'))).toBe(true)
    // The path is under the test's own temporary directory.
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    await expect(readFile(path, 'utf8')).resolves.toBe('%PDF-1.4 x')
    expect(
      client.request.mock.calls.some(([url]) => url.includes('pending-1')),
    ).toBe(false)
  })

  it('reports a document the sede does not give', async () => {
    const client = scriptedClient(
      ...registradoresNotificationsPages(readable),
      registradoresJsonResponse({ documentos: [{ idDocumento: 'doc-1' }] }),
      registradoresJsonResponse({ message: 'error' }),
    )
    const result = await listRegistradoresNotifications(client, { outDir })
    expect(result.downloads?.[0]?.files).toEqual([])
    expect(result.downloads?.[0]?.errors[0]).toContain('no PDF came back')
  })

  it('refuses an unknown user and an unknown identifier', async () => {
    await expect(
      listRegistradoresNotifications(
        scriptedClient(...registradoresNotificationsPages()),
        { user: 'otra' },
      ),
    ).rejects.toThrow('--usuario otra is not one of the users')
    await expect(
      listRegistradoresNotifications(
        scriptedClient(...registradoresNotificationsPages()),
        { ids: ['nope'] },
      ),
    ).rejects.toThrow('not among the notifications of the acting user: nope')
  })
})
