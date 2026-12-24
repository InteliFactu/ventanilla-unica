import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { saveFiledM036 } from './saveFiledM036'

const receipt = {
  labels: ['ok'],
  urls: [
    '/wlpl/inwinvoc/es.aeat.dit.adu.eeca.catalogo.vis.VisualizaSc?COMPLETA=NO&CSV=ABCDEFGH12345678',
  ],
}
const pdf = htmlResponse('https://www2.agenciatributaria.gob.es/x', '%PDF-1.4')
const page = htmlResponse('https://www2.agenciatributaria.gob.es/x', '<html>')
const newDir = async (): Promise<string> => mkdtemp(join(tmpdir(), 'm036-'))

describe('saveFiledM036', () => {
  it('requests nothing without a directory', async () => {
    const client = scriptedClient(pdf)
    await expect(
      saveFiledM036(client, 'B00000000', receipt, undefined),
    ).resolves.toEqual(receipt)
    expect(client.request.mock.calls).toEqual([])
  })

  it('saves the PDF behind the CSV of the receipt', async () => {
    const saved = await saveFiledM036(
      scriptedClient(pdf),
      'B00000000',
      receipt,
      await newDir(),
    )
    expect(saved.pdfPath).toMatch(/aeat-csv-ABCDEFGH12345678\.pdf$/)
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- a temporary test directory
    expect(await readFile(saved.pdfPath ?? '', 'utf8')).toBe('%PDF-1.4')
  })

  it('keeps the receipt when the download fails or no CSV came', async () => {
    const failed = await saveFiledM036(
      scriptedClient(page),
      'B00000000',
      receipt,
      await newDir(),
    )
    expect(failed).toMatchObject(receipt)
    expect(failed.saveError).toMatch(/the act is done; do not repeat it/)
    const without = await saveFiledM036(
      scriptedClient(),
      'B00000000',
      { labels: [], urls: [] },
      await newDir(),
    )
    expect(without.saveError).toContain('links to no CSV')
  })
})
