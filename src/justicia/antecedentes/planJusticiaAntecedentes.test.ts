import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import { planJusticiaAntecedentes } from './planJusticiaAntecedentes'

describe('planJusticiaAntecedentes', () => {
  it('refuses --confirmar si before any request, because the request is paid', async () => {
    const request = vi.fn<HttpClient['request']>()
    const client: HttpClient = { request, cookie: () => undefined }
    await expect(planJusticiaAntecedentes(client, true)).rejects.toThrow(
      'does not pay',
    )
    expect(request).not.toHaveBeenCalled()
  })
})
