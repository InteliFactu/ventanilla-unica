import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import { openAeatSession } from '../session/openAeatSession'
import { pressM036Validation } from '../taxAddress/pressM036Validation'
import { submitM036 } from '../taxAddress/submitM036'
import { declareInactivity } from './declareInactivity'
import type { InactivityRequest } from './types/InactivityRequest'

vi.mock('../session/openAeatSession', () => ({ openAeatSession: vi.fn() }))
vi.mock('../taxAddress/openM036Form', () => ({ openM036Form: vi.fn() }))
vi.mock('../taxAddress/pressM036Validation', () => ({
  pressM036Validation: vi.fn(),
}))
vi.mock('../taxAddress/submitM036', () => ({ submitM036: vi.fn() }))
vi.mock('../taxAddress/saveFiledM036', () => ({
  saveFiledM036: vi.fn(async () => Promise.resolve({ labels: ['ok'] })),
}))
vi.mock('./fillInactivity', () => ({ fillInactivity: vi.fn() }))

const client: HttpClient = { request: vi.fn(), cookie: () => undefined }
const request: InactivityRequest = {
  nif: 'E00000000',
  fecha: '31/10/2026',
  lugar: 'Madrid',
  firmado: 'GARCIA ANA',
  calidad: 'Representante',
  validate: false,
  confirm: false,
}

describe('declareInactivity', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('plans offline without a request', async () => {
    const result = await declareInactivity(client, request)
    expect(result.executed).toBe(false)
    expect(result.plan.join('\n')).toContain('casilla 140')
    expect(openAeatSession).not.toHaveBeenCalled()
  })

  it('refuses a person or a bad date even when confirmed', async () => {
    const result = await declareInactivity(client, {
      ...request,
      nif: '12345678Z',
      fecha: '31/02/2026',
      confirm: true,
    })
    expect(result.executed).toBe(false)
    expect(result.notes).toHaveLength(2)
    expect(openAeatSession).not.toHaveBeenCalled()
  })

  it('validates at the AEAT without filing', async () => {
    const result = await declareInactivity(client, {
      ...request,
      validate: true,
    })
    expect(pressM036Validation).toHaveBeenCalledOnce()
    expect(submitM036).not.toHaveBeenCalled()
    expect(result.notes[0]).toContain('nothing was filed')
  })

  it('files only when confirmed', async () => {
    const result = await declareInactivity(client, {
      ...request,
      confirm: true,
    })
    expect(submitM036).toHaveBeenCalledOnce()
    expect(result.executed).toBe(true)
  })
})
