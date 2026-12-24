/* eslint-disable security/detect-non-literal-fs-filename -- every path is one this test built under its own temp dir */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import type { HttpClient } from '../../http/types/HttpClient'
import { buildTestIdentity } from '../../signing/fixtures/buildTestIdentity'
import type { FakeCarpetaClient } from '../notifications/types/FakeCarpetaClient'
import { submitCarpetaApplication } from './submitCarpetaApplication'

const identity = buildTestIdentity()
const draft = '1234567890123456789012'
const url = 'https://sede.gobex.es/SEDE/privado/ciudadanos/solicitud.jsf'
const page = htmlResponse(
  url,
  `<form id="f_solicitud" action="${url}" method="post">
<input type="hidden" name="f_solicitud:rue" value="${draft}"/>
<input type="hidden" name="f_solicitud:hash" value="${'A'.repeat(27)}="/>
<input type="image" name="f_solicitud:sign" src="/img/bt_firmaryregistrar_on.png"/>
<input type="button" name="f_solicitud:confirm" onclick="Richfaces.hideModalPanel(document.getElementById('f_solicitud:panel_firma'))"/>
</form>`,
)
const newDir = (): string => mkdtempSync(join(tmpdir(), 'carpeta-filing-'))

/** The draft PDF, the step that prepares the signature, and `signature` as the answer to the filing. */
const clientAnswering = (signature: () => string): FakeCarpetaClient => ({
  request: vi
    .fn<HttpClient['request']>()
    .mockResolvedValueOnce({
      ...htmlResponse(url, ''),
      body: Buffer.from('%PDF-draft'),
    })
    .mockResolvedValueOnce(htmlResponse(url, page.text))
    .mockImplementationOnce(async () =>
      Promise.resolve(htmlResponse(url, signature())),
    )
    .mockRejectedValue(new Error('unexpected request')),
  cookie: () => undefined,
})

const registeredHtml =
  '<p>Su petición ha sido registrada con nº 2026000000000001</p>'

describe('submitCarpetaApplication', () => {
  it('returns the registration number and keeps the evidence', async () => {
    const outDir = newDir()
    const client = clientAnswering(() => registeredHtml)
    const response = join(outDir, `${draft}-after-signing.html`)
    await expect(
      submitCarpetaApplication(client, identity, page, outDir),
    ).resolves.toMatchObject({
      draft,
      registered: true,
      registration: '2026000000000001',
      response,
    })
    expect(readFileSync(response, 'utf8')).toContain('2026000000000001')
    expect(
      client.request.mock.calls[2]?.[1]?.form?.['f_solicitud:firma'],
    ).toBeTruthy()
  })

  it('says the draft may be registered when the answer is lost, and does not retry', async () => {
    const client = clientAnswering(() => {
      throw new Error('timeout')
    })
    await expect(
      submitCarpetaApplication(client, identity, page, newDir()),
    ).rejects.toThrow(
      new RegExp(`draft ${draft} may or may not be registered.*timeout`),
    )
    expect(client.request).toHaveBeenCalledTimes(3)
  })

  it('still returns the registration number when the evidence cannot be saved', async () => {
    const outDir = newDir()
    const client = clientAnswering(() => {
      rmSync(outDir, { recursive: true })
      writeFileSync(outDir, '')
      return registeredHtml
    })
    await expect(
      submitCarpetaApplication(client, identity, page, outDir),
    ).resolves.toMatchObject({
      registered: true,
      registration: '2026000000000001',
      saveError: expect.stringContaining('do not repeat it') as string,
    })
  })

  it.each([
    ['<p>Código: 12. Error: servicio no disponible</p>', false],
    ['<p>Página en mantenimiento</p>', 'unknown'],
  ])('reads %s as registered: %s', async (html, registered) => {
    await expect(
      submitCarpetaApplication(
        clientAnswering(() => html),
        identity,
        page,
        newDir(),
      ),
    ).resolves.toMatchObject({ registered, registration: undefined })
  })
})
