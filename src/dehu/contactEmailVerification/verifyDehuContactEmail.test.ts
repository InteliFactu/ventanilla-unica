import { describe, expect, it, vi } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { verifyDehuContactEmail } from './verifyDehuContactEmail'

vi.mock('../session/loginWithCertificate')

const jwt = `h.${Buffer.from(JSON.stringify({ username: '00000000T' })).toString('base64url')}.s`
const contactUrl = 'https://dehu.redsara.es/api/v1/contact/x'
const record = (status: number): ReturnType<typeof htmlResponse> =>
  htmlResponse(
    contactUrl,
    `{"nif":"00000000T","email1":"owner@example.org","email1_confirmacion":1,"email2":"Advisor@example.org","email2_confirmacion":${String(status)},"contactoPush":[]}`,
  )
const email = 'advisor@example.org'

describe('verifyDehuContactEmail', () => {
  it('only reads without the confirmation', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(jwt)
    const client = scriptedClient(record(0))
    await expect(
      verifyDehuContactEmail(client, email, '123456', false),
    ).resolves.toEqual({
      nif: '00000000T',
      email: 'Advisor@example.org',
      applied: false,
      verified: false,
    })
    expect(client.request.mock.calls).toHaveLength(1)
  })

  it('puts the code as the front does and reads the contact back', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(jwt)
    const client = scriptedClient(
      record(0),
      htmlResponse(contactUrl, ''),
      record(1),
    )
    await expect(
      verifyDehuContactEmail(client, email, '123456', true),
    ).resolves.toMatchObject({ applied: true, verified: true })
    const put = client.request.mock.calls[1]
    expect(put?.[0]).toBe(
      'https://dehu.redsara.es/api/v1/contact/verify/MDAwMDAwMDBU',
    )
    expect(put?.[1]?.method).toBe('PUT')
    expect(JSON.parse(String(put?.[1]?.body))).toEqual({
      nif: '00000000T',
      email: 'Advisor@example.org',
      code: '123456',
    })
  })

  it('says the code was accepted when the contact cannot be read back', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(jwt)
    const client = scriptedClient(record(0), htmlResponse(contactUrl, ''))
    client.request.mockRejectedValue(new Error('socket hang up'))
    await expect(
      verifyDehuContactEmail(client, email, '123456', true),
    ).rejects.toThrow(/the code was sent and accepted.*socket hang up/)
  })

  it('fails on a refused code', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(jwt)
    const client = scriptedClient(record(0), {
      ...htmlResponse(contactUrl, '{}'),
      status: 409,
    })
    await expect(
      verifyDehuContactEmail(client, email, '000000', true),
    ).rejects.toThrow('HTTP 409')
  })

  it('refuses an address not listed or already confirmed', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(jwt)
    await expect(
      verifyDehuContactEmail(
        scriptedClient(record(0)),
        'x@example.org',
        '1',
        true,
      ),
    ).rejects.toThrow('not among')
    await expect(
      verifyDehuContactEmail(scriptedClient(record(2)), email, '1', true),
    ).rejects.toThrow('already confirmed')
    await expect(
      verifyDehuContactEmail(scriptedClient(record(3)), email, '1', true),
    ).rejects.toThrow('not waiting for a code (status 3)')
  })
})
