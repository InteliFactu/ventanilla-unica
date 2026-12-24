import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { respondJson } from '../../dgsfp/fixtures/respondJson'
import { buildTestIdentity } from '../../signing/fixtures/buildTestIdentity'
import { buildRegFilingQuery } from '../fixtures/buildRegFilingQuery'
import { fakeRegClient } from '../fixtures/fakeRegClient'
import { fileRegEntry } from './fileRegEntry'

const { dir, query } = buildRegFilingQuery()
const identity = buildTestIdentity('PEREZ GIL ANA - 00000000T')
const hangUp = 'socket hang up'
const signPath = 'signCertificate'
const writes = ['/documents/', 'registry/?certificate=true', signPath]

describe('fileRegEntry', () => {
  it('only reads without confirmation', async () => {
    const client = fakeRegClient()
    const result = await fileRegEntry(client, query, {
      identity,
      confirmed: false,
      outDir: dir,
    })
    expect(result.executed).toBe(false)
    expect(result.plan).toContain(
      'Domicilio: Calle Mayor 1, 10001 Prueba (Cáceres)',
    )
    expect(
      client.calls.filter((call) => writes.some((w) => call.url.includes(w))),
    ).toEqual([])
  })

  it('uploads, creates, signs the summary XAdES detached and saves the receipt', async () => {
    const client = fakeRegClient()
    const result = await fileRegEntry(client, query, {
      identity,
      confirmed: true,
      outDir: dir,
    })
    const create = client.calls.find((c) => c.url.endsWith('certificate=true'))
    const entry = JSON.parse(create?.body ?? '{}') as {
      interesteds: { sSurname: string; city: string }[]
      attachments: { uuid: string }[]
    }
    expect(entry.interesteds[0]).toMatchObject({
      sSurname: 'GIL',
      city: '0001',
    })
    expect(entry.attachments.map((a) => a.uuid)).toEqual(['d1'])
    const sign = client.calls.find((c) => c.url.includes(`${signPath}/u1`))
    const { xmlSummarySigned } = JSON.parse(sign?.body ?? '{}') as {
      xmlSummarySigned: string
    }
    const xml = Buffer.from(xmlSummarySigned, 'base64').toString()
    expect(xml).toContain('<AFIRMA Id=')
    expect(xml).toContain('xmldsig-more#rsa-sha512')
    expect(result.receipt?.saved).toEqual([
      join(dir, 'v1-JustificanteFirmado.pdf'),
    ])
  })

  it('fails loudly when the API refuses the signature', async () => {
    const client = fakeRegClient([
      (url) => url.includes(`${signPath}/`),
      (url) => respondJson(url, { uuid: 'u1', sign: false }),
    ])
    await expect(
      fileRegEntry(client, query, { identity, confirmed: true, outDir: dir }),
    ).rejects.toThrow('signature was refused')
  })

  it.each([
    ['is lost', undefined, hangUp],
    ['says nothing', {}, 'does not say'],
  ])(
    'says the entry may be filed when the signature answer %s',
    async (_, answer, cause) => {
      const client = fakeRegClient([
        (url) => url.includes(`${signPath}/`),
        (url) => {
          if (answer === undefined) throw new Error(hangUp)
          return respondJson(url, answer)
        },
      ])
      const filing = fileRegEntry(client, query, {
        identity,
        confirmed: true,
        outDir: dir,
      })
      await expect(filing).rejects.toThrow(
        'entry u1 may or may not be filed; check `reg registros`',
      )
      await expect(filing).rejects.toThrow(cause)
      expect(client.calls.filter((c) => c.url.includes(signPath))).toHaveLength(
        1,
      )
    },
  )

  it('returns the filed entry when reading it back fails', async () => {
    const client = fakeRegClient([
      (url) => url.endsWith('registry/u1'),
      () => {
        throw new Error(hangUp)
      },
    ])
    const result = await fileRegEntry(client, query, {
      identity,
      confirmed: true,
      outDir: dir,
    })
    expect(result).toMatchObject({ executed: true, receipt: { uuid: 'u1' } })
    expect(result.receipt?.saveError).toContain(hangUp)
    expect(result.notes.join(' ')).toContain('Entry u1 is filed')
  })
})
