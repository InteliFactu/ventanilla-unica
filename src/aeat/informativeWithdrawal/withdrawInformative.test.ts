import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import { fakeWithdrawalClient } from './fixtures/fakeWithdrawalClient'
import { withdrawalDetailHtml } from './fixtures/withdrawalDetailHtml'
import { withdrawalPageHtml } from './fixtures/withdrawalPageHtml'
import { withdrawalRecord } from './fixtures/withdrawalRecord'
import { withdrawInformative } from './withdrawInformative'

const query = {
  nif: 'B00000000',
  modelo: '349',
  ejercicio: '2026',
  justificante: '3490000100001',
}
const bodyPosts = (request: HttpClient['request']): unknown[][] =>
  vi.mocked(request).mock.calls.filter(([, init]) => init?.body !== undefined)

describe('withdrawInformative', () => {
  it('prints the plan and posts nothing with effect when not confirmed', async () => {
    const { client, request } = fakeWithdrawalClient()
    const result = await withdrawInformative(client, query, {
      confirmed: false,
      outDir: undefined,
    })
    expect(result.executed).toBe(false)
    expect(result.plan[0]).toMatch(/justificante 3490000100001/)
    expect(bodyPosts(request)).toEqual([])
  })

  it('posts the signed form and saves the answer when confirmed', async () => {
    const out = await mkdtemp(join(tmpdir(), 'baja-'))
    try {
      const { client, request } = fakeWithdrawalClient({
        answer: 'Baja registrada',
        detailAfter:
          '<li><strong>ESTADO:</strong>&nbsp;<span>DECLARACION DE BAJA</span></li>',
      })
      const result = await withdrawInformative(client, query, {
        confirmed: true,
        outDir: out,
      })
      const [post] = bodyPosts(request) as [string, { body: string }][]
      expect(post?.[1].body).toContain('FIR=FirmaBasica')
      expect(post?.[1].body).toContain('CODEXPED=2026349000000000000001')
      expect(result.executed).toBe(true)
      expect(result.receipt?.estadoBefore).toBe(
        'DECLARACION CORRECTA (15.12.2026)',
      )
      // eslint-disable-next-line security/detect-non-literal-fs-filename
      expect(await readFile(result.receipt?.responsePath ?? '', 'utf8')).toBe(
        'Baja registrada',
      )
    } finally {
      await rm(out, { recursive: true, force: true })
    }
  })

  it.each([
    [{ answerStatus: 500 }, /answered HTTP 500/],
    [{ answer: 'Baja registrada' }, /the state reads DECLARACION CORRECTA/],
    [{ answer: withdrawalPageHtml() }, /the state reads DECLARACION CORRECTA/],
  ])('reports the baja as unknown without proof: %#', async (fake, cause) => {
    const { client, request } = fakeWithdrawalClient(fake)
    const baja = withdrawInformative(client, query, {
      confirmed: true,
      outDir: undefined,
    })
    await expect(baja).rejects.toThrow(/may or may not be withdrawn; check/)
    await expect(baja).rejects.toThrow(cause)
    expect(bodyPosts(request)).toHaveLength(1)
  })

  it('keeps the CSV when its justificante cannot be downloaded', async () => {
    const out = await mkdtemp(join(tmpdir(), 'baja-'))
    try {
      const { client } = fakeWithdrawalClient()
      const result = await withdrawInformative(client, query, {
        confirmed: true,
        outDir: out,
      })
      expect(result.executed).toBe(true)
      expect(result.receipt?.csv).toBe('BBBB111122223333')
      expect(result.receipt?.saveError).toMatch(/do not repeat it/)
    } finally {
      await rm(out, { recursive: true, force: true })
    }
  })

  it('throws when the sede answers an alert, after posting once', async () => {
    const { client, request } = fakeWithdrawalClient({
      answer: "<div id='idDivAlertas'><p>Operación no permitida</p></div>",
    })
    await expect(
      withdrawInformative(client, query, {
        confirmed: true,
        outDir: undefined,
      }),
    ).rejects.toThrow(/refused the baja: Operación no permitida/)
    expect(bodyPosts(request)).toHaveLength(1)
  })

  it('refuses a justificante that is not listed, in either mode', async () => {
    await expect(
      withdrawInformative(
        fakeWithdrawalClient().client,
        { ...query, justificante: '3490000900001' },
        { confirmed: true, outDir: undefined },
      ),
    ).rejects.toThrow(/nothing is withdrawn/)
  })

  it('refuses a listed declaration that is already withdrawn without posting', async () => {
    const { client, request } = fakeWithdrawalClient({
      estados: ['DECLARACION DE BAJA'],
    })
    await expect(
      withdrawInformative(client, query, {
        confirmed: true,
        outDir: undefined,
      }),
    ).rejects.toThrow(/already withdrawn/)
    expect(bodyPosts(request)).toEqual([])
  })

  it('refuses when the detail offers no baja link', async () => {
    await expect(
      withdrawInformative(
        fakeWithdrawalClient({ detailHtml: withdrawalDetailHtml(false) })
          .client,
        query,
        { confirmed: true, outDir: undefined },
      ),
    ).rejects.toThrow(/offers no "Baja/)
  })

  it('refuses, posting nothing, when the baja page names another justificante', async () => {
    const { client, request } = fakeWithdrawalClient({
      pageHtml: withdrawalPageHtml(withdrawalRecord('3490000200001')),
    })
    await expect(
      withdrawInformative(client, query, {
        confirmed: true,
        outDir: undefined,
      }),
    ).rejects.toThrow(/does not match the request/)
    expect(bodyPosts(request)).toEqual([])
  })
})
