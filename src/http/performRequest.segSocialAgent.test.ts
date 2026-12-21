import { ClientRequest } from 'node:http'
import { request } from 'node:https'
import { Socket } from 'node:net'
import { Readable } from 'node:stream'

import { describe, expect, it, vi } from 'vitest'

import { CookieJar } from './CookieJar'
import { performRequest } from './performRequest'

vi.mock('node:https', () => ({ request: vi.fn() }))

describe('Seguridad Social sockets', () => {
  it.each([
    ['https://idp.seg-social.es/PGIS/Login', false],
    ['https://sede.sepe.gob.es/start', undefined],
    ['https://seg-social.es.evil.test/start', undefined],
  ])('chooses the agent for %s', async (url, expected) => {
    const outgoing = new ClientRequest({
      host: 'portal.invalid',
      createConnection: () => new Socket(),
    })
    outgoing.end = vi.fn(() => {
      queueMicrotask(() => {
        outgoing.emit(
          'response',
          Object.assign(Readable.from([]), {
            statusCode: 200,
            headers: {},
          }),
        )
      })
      return outgoing
    })
    vi.mocked(request).mockReturnValueOnce(outgoing)
    await performRequest(url, undefined, new CookieJar(), {})
    const sent = vi.mocked(request).mock.lastCall?.[0]
    expect(sent).toHaveProperty('hostname', new URL(url).hostname)
    expect((sent as { agent?: unknown }).agent).toBe(expected)
  })
})
