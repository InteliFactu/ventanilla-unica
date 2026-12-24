/* eslint-disable security/detect-non-literal-fs-filename -- paths belong to this test's temporary directory */
import { mkdtempSync, readFileSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../../http/types/HttpClient'
import { issueStaPadronCertificate } from './issueStaPadronCertificate'

const entry = (label: string, value: string): string =>
  `<dt class="entry-label ">${label}</dt><dd class="entry-value ">${value}</dd>`

const page = `<a href="/sta/CarpetaPrivate/Logout?EXIT=true">Salir</a>
<form id="webAppPageForm"><input type="hidden" id="APP_CODE" name="APP_CODE" value="STA"/></form>
<h4 class="title4 ">Identificación del ciudadano</h4>${entry('Nombre', 'ANA PRUEBA')}${entry('Documento', 'DNI: 00000000-T')}
<a onclick="callWidgetEventExecuteOn('DATOS_HABITANTE', 'BOTON', 'IMPRIMIR', 'EPOB_VC_0010', '/sta/docs/GetDocumentServlet','');"><span class="a-text">Certificado individual</span></a>`

const answer = (url: string, text: string, body = Buffer.from(text)) => ({
  status: 200,
  url,
  headers: {},
  body,
  text,
})

const requestOf = (): ReturnType<typeof vi.fn<HttpClient['request']>> =>
  vi
    .fn<HttpClient['request']>()
    .mockImplementation(async (url) =>
      Promise.resolve(
        url.includes('GetDocumentServlet')
          ? answer(url, '', Buffer.from('%PDF-1.4 synthetic'))
          : answer(url, page),
      ),
    )

const clientOf = (request: HttpClient['request']): HttpClient => ({
  request,
  cookie: () => undefined,
})

const servletCalls = (request: ReturnType<typeof requestOf>): unknown[][] =>
  request.mock.calls.filter(([url]) => url.includes('GetDocumentServlet'))

describe('issueStaPadronCertificate', () => {
  it('plans without requesting the certificate', async () => {
    const request = requestOf()
    const plan = await issueStaPadronCertificate(
      clientOf(request),
      'individual',
      false,
      undefined,
    )
    expect(plan).toMatchObject({
      confirmed: false,
      code: 'EPOB_VC_0010',
      holder: 'ANA PRUEBA',
    })
    expect(servletCalls(request)).toHaveLength(0)
  })

  it('refuses a type the page does not offer', async () => {
    await expect(
      issueStaPadronCertificate(
        clientOf(requestOf()),
        'colectivo',
        false,
        undefined,
      ),
    ).rejects.toThrow('EPOB_VC_0210')
  })

  it('refuses to issue without a directory, before any request', async () => {
    const request = requestOf()
    await expect(
      issueStaPadronCertificate(
        clientOf(request),
        'individual',
        true,
        undefined,
      ),
    ).rejects.toThrow('--confirmar si needs --out')
    expect(request).not.toHaveBeenCalled()
  })

  it('issues and saves the PDF only when confirmed', async () => {
    const request = requestOf()
    const outDir = mkdtempSync(join(tmpdir(), 'padron-'))
    const result = await issueStaPadronCertificate(
      clientOf(request),
      'individual',
      true,
      outDir,
    )
    expect(servletCalls(request)).toHaveLength(1)
    expect(readFileSync(result.pdfPath ?? '').toString()).toContain('%PDF-')
    const permissionBits = 0o777
    expect(statSync(result.pdfPath ?? '').mode & permissionBits).toBe(0o600)
    const second = await issueStaPadronCertificate(
      clientOf(requestOf()),
      'individual',
      true,
      outDir,
    )
    expect(second.pdfPath).toBe(join(outDir, 'caceres-padron-individual-2.pdf'))
  })
})
