import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { sentUuids as sent } from '../selfAssessmentDraft/fixtures/sentUuids'
import { model200FakeClient } from './fixtures/model200FakeClient'
import { model200File } from './fixtures/model200File'
import { present200 } from './present200'

const nif = 'B12345674'
const file = Buffer.from(model200File(), 'latin1')

describe('present200', () => {
  let out = ''
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- test directory
  const saved = async () => readdir(out)
  beforeEach(async () => {
    out = await mkdtemp(join(tmpdir(), 'm200-'))
  })
  afterEach(async () => {
    await rm(out, { recursive: true })
  })

  it('stops at the signature dialog and files nothing without confirmation', async () => {
    const { client, request } = model200FakeClient()
    const result = await present200(client, file, { out }, nif)
    expect(result).toMatchObject({
      executed: false,
      plan: [
        'resultado 0,00, forma de pago Resultado cero',
        'signed by B12345674 TEST SL on behalf of B12345674 TEST SL',
      ],
    })
    expect(result.notes[0]).toBe('aviso 40319 text')
    expect(await saved()).toEqual(['aeat-200-20250A-borrador.pdf'])
    expect(sent(request)).toEqual(
      expect.arrayContaining(['ok', 'val', 'pag', 'fdp', 'fe']),
    )
    expect(sent(request)).not.toContain('chk')
    expect(sent(request)).not.toContain('env')
  })

  it('files once and saves the receipt when confirmed', async () => {
    const { client, request } = model200FakeClient()
    const options = { out, confirmar: 'si' }
    const result = await present200(client, file, options, nif)
    expect(result.executed).toBe(true)
    expect(result.receipt?.labels).toContain('Justificante 2000000000000')
    expect(sent(request).filter((uuid) => uuid === 'env')).toHaveLength(1)
    expect(await saved()).toContain('200-2025-justificante.pdf')
  })

  it('returns the receipt with the error when only its PDF is missing', async () => {
    const { client } = model200FakeClient({ receiptUrl: '' })
    const options = { out, confirmar: 'si' }
    const result = await present200(client, file, options, nif)
    expect(result).toMatchObject({
      executed: true,
      receipt: { labels: ['Justificante 2000000000000'] },
    })
    expect(result.receipt?.saveError).toContain('Missing receipt PDF')
    expect(await saved()).toContain('aeat-200-20250A-presentacion.txt')
  })

  it.each([
    [
      'another text',
      { signed: model200File('', 'B12345674').replace('TEST', 'EVIL') },
      'differs',
    ],
    ['a result to pay', { result: '10,00' }, 'zero result'],
  ])('refuses %s before signing', async (_, answers, message) => {
    const { client, request } = model200FakeClient(answers)
    await expect(
      present200(client, file, { out, confirmar: 'si' }, nif),
    ).rejects.toThrow(message)
    expect(sent(request)).not.toContain('env')
  })

  it('stops on a validation error', async () => {
    const { client, request } = model200FakeClient({ kind: 'Error' })
    const options = { out, confirmar: 'si' }
    const result = await present200(client, file, options, nif)
    expect(result).toMatchObject({ executed: false, plan: [] })
    expect(sent(request)).not.toContain('pag')
  })

  it('refuses another holder, another model and a confirmation without --out', async () => {
    const { client, request } = model200FakeClient()
    await expect(present200(client, file, {}, 'B00000000')).rejects.toThrow(
      'certificate holder',
    )
    await expect(
      present200(client, file, { confirmar: 'si' }, nif),
    ).rejects.toThrow('--out')
    await expect(
      present200(client, Buffer.from('<T303020263T0000>'), {}, nif),
    ).rejects.toThrow('only the 200 of 2025')
    expect(request).not.toHaveBeenCalled()
  })
})
