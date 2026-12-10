import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import { communicationsCollection } from '../api/communicationsCollection'
import { fetchRealizedNotifications } from '../notifications/fetchers/fetchRealizedNotifications'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { readJwtUsername } from '../session/readJwtUsername'
import { listCommunications } from './listCommunications'

vi.mock('../session/loginWithCertificate')
vi.mock('../session/readJwtUsername')
vi.mock('../notifications/fetchers/fetchRealizedNotifications')

const client: HttpClient = { request: vi.fn(), cookie: () => undefined }

describe('listCommunications', () => {
  it('sweeps the communications collection and marks each item as a communication', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue('TOKEN')
    vi.mocked(readJwtUsername).mockReturnValue('08885194H')
    vi.mocked(fetchRealizedNotifications).mockResolvedValue({
      notifications: [
        {
          id: '2616418005337',
          subject: 'Comunicación administrativa',
          issuer: 'Agencia Estatal de Administración Tributaria',
          createdAt: '2026-12-10T13:21:55+01:00',
          state: 'other',
          rawState: 'LEIDA',
        },
      ],
      pages: 12,
    })

    const result = await listCommunications(client, {
      year: 2026,
      expectedNif: '08885194h',
    })

    expect(fetchRealizedNotifications).toHaveBeenCalledWith(
      client,
      'TOKEN',
      2026,
      communicationsCollection,
    )
    expect(result.count).toBe(1)
    expect(result.pages).toBe(12)
    expect(result.communications[0]?.kind).toBe('communication')
  })

  it('refuses a session that belongs to another holder', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue('TOKEN')
    vi.mocked(readJwtUsername).mockReturnValue('76048463K')

    await expect(
      listCommunications(client, { year: 2026, expectedNif: '08885194H' }),
    ).rejects.toThrow('different holder')
  })
})
