import { describe, expect, it, vi } from 'vitest'

import { communicationsCollection } from '../../dehu/api/communicationsCollection'
import { listCommunications } from '../../dehu/communications/listCommunications'
import { downloadNotificationDocuments } from '../../dehu/documents/downloadNotificationDocuments'
import type { HttpClient } from '../../http/types/HttpClient'
import { dehuComunicaciones } from './dehuComunicaciones'

vi.mock('../../dehu/communications/listCommunications')
vi.mock('../../dehu/documents/downloadNotificationDocuments')

const client: HttpClient = { request: vi.fn(), cookie: () => undefined }

describe('dehuComunicaciones', () => {
  it('lists the year asked for when no --out is given', async () => {
    vi.mocked(listCommunications).mockResolvedValue({
      year: 2026,
      communications: [],
      count: 0,
      pages: 12,
    })

    await dehuComunicaciones.run(client, { year: '2026', nif: '12345678Z' })

    expect(listCommunications).toHaveBeenCalledWith(client, {
      year: 2026,
      expectedNif: '12345678Z',
    })
    expect(downloadNotificationDocuments).not.toHaveBeenCalled()
  })

  it('downloads the chosen communications from their collection with --out', async () => {
    vi.mocked(downloadNotificationDocuments).mockResolvedValue({
      year: 2026,
      requested: 1,
      downloaded: [],
      notes: [],
    })

    await dehuComunicaciones.run(client, {
      year: '2026',
      id: '2616418005337, ',
      nif: '12345678z',
      out: '/tmp/out',
    })

    expect(downloadNotificationDocuments).toHaveBeenCalledWith(
      client,
      {
        year: 2026,
        ids: ['2616418005337'],
        expectedNif: '12345678Z',
        collection: communicationsCollection,
      },
      '/tmp/out',
    )
  })

  it('rejects a year that is not a whole number', async () => {
    await expect(
      dehuComunicaciones.run(client, { year: 'next' }),
    ).rejects.toThrow('--year')
  })
})
