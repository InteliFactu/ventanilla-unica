import { describe, expect, it, vi } from 'vitest'

import { scriptedClient } from '../../../../http/fixtures/scriptedClient'
import { fetchRayuelaTemplate } from './fetchRayuelaTemplate'
import { sendRayuelaReply } from './sendRayuelaReply'

vi.mock('./fetchRayuelaTemplate')

const send = async (): ReturnType<typeof sendRayuelaReply> =>
  sendRayuelaReply(
    scriptedClient(),
    { config: {}, recipientId: '1' } as Parameters<typeof sendRayuelaReply>[1],
    '<p>Synthetic</p>',
  )

describe('sendRayuelaReply', () => {
  it('says the reply may have been sent when the answer is lost', async () => {
    vi.mocked(fetchRayuelaTemplate)
      .mockReset()
      .mockResolvedValueOnce({} as never)
      .mockRejectedValueOnce(new Error('timeout'))
    await expect(send()).rejects.toThrow(
      /may or may not have been sent.*--bandeja ENV.*cause: timeout/,
    )
    expect(fetchRayuelaTemplate).toHaveBeenCalledTimes(2)
  })

  it('says nothing about a send when an earlier read fails', async () => {
    vi.mocked(fetchRayuelaTemplate)
      .mockReset()
      .mockRejectedValueOnce(new Error('timeout'))
    await expect(send()).rejects.toThrow(/^timeout$/)
  })
})
