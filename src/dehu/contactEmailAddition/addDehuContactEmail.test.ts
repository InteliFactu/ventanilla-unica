import { describe, expect, it, vi } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { confirmContactUpdate } from '../contactEmailRemoval/confirmContactUpdate'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { addDehuContactEmail } from './addDehuContactEmail'

vi.mock('../session/loginWithCertificate')
vi.mock('../contactEmailRemoval/confirmContactUpdate')

const jwt = `h.${Buffer.from(JSON.stringify({ username: '00000000T' })).toString('base64url')}.s`
const contactUrl = 'https://dehu.redsara.es/api/v1/contact/x'
const record = (emails: string): ReturnType<typeof htmlResponse> =>
  htmlResponse(
    contactUrl,
    `{"nif":"00000000T",${emails},"telefono":null,"noticeTime":"24x7","contactoPush":[]}`,
  )
const ownerEmail = 'owner@example.org'
const owner = `"email1":"${ownerEmail}","email1_confirmacion":1`
const added = 'advisor@example.org'

describe('addDehuContactEmail', () => {
  it('only reads without the confirmation', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(jwt)
    const client = scriptedClient(record(owner))
    await expect(addDehuContactEmail(client, added, false)).resolves.toEqual({
      nif: '00000000T',
      added,
      emails: [
        { email: ownerEmail, confirmed: true },
        { email: added, confirmed: false },
      ],
      applied: false,
      verified: false,
      lost: [],
    })
    expect(client.request.mock.calls).toHaveLength(1)
    expect(confirmContactUpdate).not.toHaveBeenCalled()
  })

  it('puts the new contact, walks the Cl@ve relay and reads it back', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(jwt)
    const client = scriptedClient(
      record(owner),
      htmlResponse(
        'https://dehu.redsara.es/api/v1/get_legal_text/2/es',
        '{"id":9}',
      ),
      htmlResponse(
        contactUrl,
        JSON.stringify(
          '<form action="https://clave.example/sp" method="post"><input name="SAMLRequest" value="r"></form>',
        ),
      ),
      record(`${owner},"email2":"advisor@example.org","email2_confirmacion":0`),
    )
    const result = await addDehuContactEmail(client, added, true)
    expect(result).toMatchObject({
      emails: [
        { email: ownerEmail, confirmed: true },
        { email: added, confirmed: false },
      ],
      applied: true,
      verified: true,
      lost: [],
    })
    expect(client.request.mock.calls[2]).toEqual([
      'https://dehu.redsara.es/api/v1/contact/MDAwMDAwMDBU',
      expect.objectContaining({ method: 'PUT' }),
    ])
    const body = client.request.mock.calls[2]?.[1]?.body
    expect(JSON.parse(String(body))).toMatchObject({
      email1: ownerEmail,
      email2: added,
      email1_confirmacion: false,
      email2_confirmacion: false,
      legalTextId: 9,
    })
    expect(confirmContactUpdate).toHaveBeenCalledTimes(1)
  })

  it('reports an earlier channel the update lost', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(jwt)
    const client = scriptedClient(
      record(owner),
      htmlResponse(
        'https://dehu.redsara.es/api/v1/get_legal_text/2/es',
        '{"id":9}',
      ),
      htmlResponse(
        contactUrl,
        JSON.stringify(
          '<form action="https://clave.example/sp" method="post"><input name="SAMLRequest" value="r"></form>',
        ),
      ),
      record(
        `"email1":"${ownerEmail}","email1_confirmacion":0,"email2":"${added}","email2_confirmacion":0`,
      ),
    )
    await expect(
      addDehuContactEmail(client, added, true),
    ).resolves.toMatchObject({
      applied: true,
      verified: false,
      lost: [`confirmation of ${ownerEmail}`],
    })
  })

  it('says the change was sent when the read after it fails', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(jwt)
    const client = scriptedClient(
      record(owner),
      htmlResponse(
        'https://dehu.redsara.es/api/v1/get_legal_text/2/es',
        '{"id":9}',
      ),
      htmlResponse(contactUrl, JSON.stringify('<form action="/sp"></form>')),
    )
    client.request.mockRejectedValue(new Error('timeout'))
    await expect(addDehuContactEmail(client, added, true)).rejects.toThrow(
      /was sent and may or may not be applied; check dehu contacto/,
    )
  })

  it('shows a status 2 email as confirmed, as verificar-email treats it', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(jwt)
    const client = scriptedClient(
      record(`"email1":"${ownerEmail}","email1_confirmacion":2`),
    )
    const result = await addDehuContactEmail(client, added, false)
    expect(result.emails).toEqual([
      { email: ownerEmail, confirmed: true },
      { email: added, confirmed: false },
    ])
  })

  it('refuses an address already listed before sending anything', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(jwt)
    const client = scriptedClient(record(owner))
    await expect(addDehuContactEmail(client, ownerEmail, true)).rejects.toThrow(
      'already among',
    )
    expect(client.request.mock.calls).toHaveLength(1)
  })
})
