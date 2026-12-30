import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import type { HttpResponse } from '../../http/types/HttpResponse'
import { landOnProsa } from './landOnProsa'

const answer = (status: number, url: string): HttpResponse => ({
  status,
  url,
  headers: {},
  body: Buffer.from(''),
  text: '',
})
const refusal = answer(400, 'https://idp.seg-social.es/PGIS/Login')
const landing = answer(
  200,
  'https://sp.seg-social.es/ProsaInternet/OnlineAccess',
)

const clientAnswering = (...answers: HttpResponse[]) => {
  const request = vi.fn<HttpClient['request']>()
  for (const each of answers) request.mockResolvedValueOnce(each)
  return { request, cookie: () => undefined }
}

describe('landOnProsa', () => {
  it('enters again when the identity provider refuses the login', async () => {
    const client = clientAnswering(refusal, landing)
    await expect(landOnProsa(client, 'AECPSED1')).resolves.toBe(landing)
    expect(client.request).toHaveBeenCalledTimes(2)
  })

  it('gives the refusal back after three attempts', async () => {
    const client = clientAnswering(refusal, refusal, refusal)
    await expect(landOnProsa(client, 'AECPSED1')).resolves.toBe(refusal)
    expect(client.request).toHaveBeenCalledTimes(3)
  })

  it('does not repeat an HTTP 400 from any other page', async () => {
    const other = answer(
      400,
      'https://sp.seg-social.es/ProsaInternet/OnlineAccess',
    )
    const client = clientAnswering(other)
    await expect(landOnProsa(client, 'AECPSED1')).resolves.toBe(other)
    expect(client.request).toHaveBeenCalledTimes(1)
  })
})
