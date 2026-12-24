import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import { downloadOneNotification } from '../documents/downloadOneNotification'
import { acceptOneNotification } from './acceptOneNotification'
import { postNotificationAcceptance } from './fetchers/postNotificationAcceptance'
import { reauthenticateForAppearance } from './reauthenticateForAppearance'

vi.mock('./reauthenticateForAppearance', () => ({
  reauthenticateForAppearance: vi.fn().mockResolvedValue('NEW'),
}))
vi.mock('./fetchers/postNotificationAcceptance', () => ({
  postNotificationAcceptance: vi.fn(),
}))
vi.mock('../documents/downloadOneNotification', () => ({
  downloadOneNotification: vi.fn().mockResolvedValue({
    id: 'N1',
    reference: 'REF1',
    files: [{ kind: 'document', status: 'saved' }],
  }),
}))

const client: HttpClient = { request: vi.fn(), cookie: () => undefined }
const session = { client, authData: 'OLD', legalTextId: '901' }
const notification = {
  id: 'N1',
  reference: 'REF1',
  subject: 'S',
  issuer: 'I',
  createdAt: '2026-01-01',
  state: 'pending' as const,
}
const sleep = vi.fn().mockResolvedValue(undefined)

describe('acceptOneNotification', () => {
  it('accepts with the fresh bearer and downloads with it', async () => {
    vi.mocked(postNotificationAcceptance).mockResolvedValueOnce(200)
    const outcome = await acceptOneNotification(
      session,
      notification,
      '/o',
      sleep,
    )
    expect(reauthenticateForAppearance).toHaveBeenCalledWith(session, 'REF1')
    expect(postNotificationAcceptance).toHaveBeenCalledWith(
      client,
      'NEW',
      'REF1',
    )
    expect(downloadOneNotification).toHaveBeenCalledWith(
      { client, authData: 'NEW' },
      { id: 'N1', reference: 'REF1' },
      '/o',
      sleep,
    )
    expect(outcome.accepted).toBe(true)
    expect(outcome.files).toHaveLength(1)
  })

  it('points to the AEAT when DEHU accepts but does not serve its act', async () => {
    vi.mocked(postNotificationAcceptance).mockResolvedValueOnce(200)
    vi.mocked(downloadOneNotification).mockResolvedValueOnce({
      id: 'N1',
      reference: 'REF1',
      files: [{ kind: 'document', status: 'failed' }],
    })
    const outcome = await acceptOneNotification(
      session,
      {
        ...notification,
        issuer: 'Agencia Estatal de Administracion Tributaria',
      },
      '/o',
      sleep,
    )
    expect(outcome.accepted).toBe(true)
    expect(outcome.hint).toContain('`aeat comparecer`')
  })

  it('skips the download without --out', async () => {
    vi.mocked(postNotificationAcceptance).mockResolvedValueOnce(200)
    vi.mocked(downloadOneNotification).mockClear()
    const outcome = await acceptOneNotification(
      session,
      notification,
      undefined,
      sleep,
    )
    expect(outcome).toMatchObject({ accepted: true, status: 200 })
    expect(downloadOneNotification).not.toHaveBeenCalled()
  })

  it('reports a refusal with its status', async () => {
    vi.mocked(postNotificationAcceptance).mockResolvedValueOnce(403)
    const outcome = await acceptOneNotification(
      session,
      notification,
      '/o',
      sleep,
    )
    expect(outcome).toMatchObject({ accepted: false, status: 403 })
  })

  it.each([
    ['a lost answer', new Error('socket hang up'), 'socket hang up'],
    ['a server error', 500, 'may or may not be done'],
  ])('reports %s as unknown, not as refused', async (_case, answer, text) => {
    vi.mocked(downloadOneNotification).mockClear()
    vi.mocked(postNotificationAcceptance).mockImplementationOnce(async () =>
      typeof answer === 'number'
        ? Promise.resolve(answer)
        : Promise.reject(answer),
    )
    const outcome = await acceptOneNotification(
      session,
      notification,
      '/o',
      sleep,
    )
    expect(outcome.accepted).toBe('unknown')
    expect(outcome.error).toContain(text)
    expect(outcome.error).toContain('dehu list --state all')
    expect(downloadOneNotification).not.toHaveBeenCalled()
  })

  it('keeps an acceptance that stands when its download fails', async () => {
    vi.mocked(postNotificationAcceptance).mockResolvedValueOnce(200)
    vi.mocked(downloadOneNotification).mockRejectedValueOnce(
      new Error('DEHU: document download failed'),
    )
    const outcome = await acceptOneNotification(
      session,
      notification,
      '/o',
      sleep,
    )
    expect(outcome).toMatchObject({
      accepted: true,
      status: 200,
      downloadError: 'DEHU: document download failed',
    })
  })
})
