import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { fiscalDataHtml } from './fixtures/fiscalDataHtml'
import { readAeatFiscalData } from './readAeatFiscalData'

const session = htmlResponse('', '')

describe('readAeatFiscalData', () => {
  let dir: string | undefined

  afterEach(async () => {
    if (dir) await rm(dir, { recursive: true, force: true })
    dir = undefined
  })

  it('asks for the page of the ejercicio and saves it as served', async () => {
    dir = await mkdtemp(join(tmpdir(), 'datos-fiscales-'))
    const client = scriptedClient(session, htmlResponse('', fiscalDataHtml))

    const report = await readAeatFiscalData(client, 'B00000000', '2025', dir)

    expect(client.request.mock.calls[1]?.[0]).toMatch(
      /\/wlpl\/IIIC-DFIS\/VisuSocDF25Net$/,
    )
    expect(report.sections).toHaveLength(2)
    expect(report.file).toMatch(
      /aeat-datos-fiscales-B00000000-2025-\d{4}-\d{2}-\d{2}\.html$/,
    )
    // The path is the file this test just wrote under its own temp dir.
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    expect(await readFile(report.file ?? '', 'utf8')).toBe(fiscalDataHtml)
  })

  it('refuses a missing page, the page of another holder and a bad year', async () => {
    const missing = { ...htmlResponse('', ''), status: 404 }
    await expect(
      readAeatFiscalData(
        scriptedClient(session, missing),
        'B00000000',
        '2026',
        undefined,
      ),
    ).rejects.toThrow(/no fiscal data page for 2026 \(HTTP 404\)/)
    await expect(
      readAeatFiscalData(
        scriptedClient(session, htmlResponse('', fiscalDataHtml)),
        'B22222222',
        '2025',
        undefined,
      ),
    ).rejects.toThrow(/not the one of B22222222/)
    await expect(
      readAeatFiscalData(scriptedClient(session), 'B00000000', '25', undefined),
    ).rejects.toThrow(/must be a year/)
  })
})
