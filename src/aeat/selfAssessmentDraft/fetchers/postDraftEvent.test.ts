import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../../http/types/HttpClient'
import { postDraftEvent } from './postDraftEvent'

describe('postDraftEvent', () => {
  it('sends a name with accents as ASCII escapes', async () => {
    const request = vi.fn<HttpClient['request']>().mockResolvedValue({
      status: 200,
      url: '',
      headers: {},
      body: Buffer.alloc(0),
      text: 'ok',
    })
    await postDraftEvent(
      {
        client: { request, cookie: () => undefined },
        baseUrl: 'https://example.invalid',
        desktopId: 'z_1',
        zkauUrl: 'https://example.invalid/zkau',
        pageUrl: 'https://example.invalid/',
        sid: 0,
      },
      { cmd: 'onChange', uuid: 'u1', data: { value: 'NÚÑEZ' } },
    )
    expect(request.mock.calls[0]?.[1]?.form?.['data_0']).toBe(
      String.raw`{"value":"N\u00da\u00d1EZ"}`,
    )
  })
})
