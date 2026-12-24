import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { buildTestIdentity } from '../../signing/fixtures/buildTestIdentity'
import { writeTestPdf } from '../../tgss/attachments/fixtures/writeTestPdf'
import { applicationDocumentXml } from '../fixtures/applicationDocumentXml'
import { filingReceiptHtml } from '../fixtures/filingReceiptHtml'
import { roleceLoginPages } from '../fixtures/roleceLoginPages'
import { roleceReceiptZip } from '../fixtures/roleceReceiptZip'
import { signingFixtures } from '../fixtures/signingFixtures'
import { signingScreenHtml } from '../fixtures/signingScreenHtml'
import { simplifiedApplicationPages } from '../fixtures/simplifiedApplicationPages'
import type { RegistrationQuery } from '../types/RegistrationQuery'
import { planRoleceRegistration } from './planRoleceRegistration'

const { nif, sender, email, identity, document } = signingFixtures
const base = 'https://registrodelicitadores.gob.es/rolece/comun/'
const query: RegistrationQuery = {
  nif,
  comunidad: 'Extremadura',
  provincia: 'Cáceres',
  email,
  emailSolicitante: 'admin@example.com',
}
const walk = (xml = document) => [
  ...roleceLoginPages(),
  ...simplifiedApplicationPages(nif),
  htmlResponse(
    `${base}inscripcionPersonaF.action`,
    signingScreenHtml(xml, nif),
  ),
]
const newDir = () => mkdtempSync(join(tmpdir(), 'ventanilla-unica-rolece-'))
const posts = (client: ReturnType<typeof scriptedClient>) =>
  client.request.mock.calls.filter((call) =>
    call[0].includes('firmarSolicitud'),
  )

describe('planRoleceRegistration', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('plans the draft, the signature and the post without filing', async () => {
    const escritura = await writeTestPdf('escritura.pdf')
    const client = scriptedClient(...walk())
    const result = await planRoleceRegistration(
      client,
      { ...query, escritura },
      false,
      identity,
    )
    expect(result.executed).toBe(false)
    const plan = result.plan.join('\n')
    expect(plan).toContain('provinciaSimpli = ES432')
    expect(plan).toContain(
      'correoElectronicoSimpliSolConfirmar = admin@example.com',
    )
    expect(plan).toContain(document)
    expect(plan).toContain('signer CN=00000000T TEST (R: B00000000)')
    expect(plan).toContain('token = onload-token')
    expect(plan).toContain('Not attached: escritura.pdf')
    expect(plan).not.toContain('ayudaCheck')
    expect(
      client.request.mock.calls.at(-1)?.[1]?.form?.['method:enviarSolicitud'],
    ).toBe('Firmar y Enviar Solicitud')
    expect(posts(client)).toHaveLength(0)
  })

  it('files once, in ISO-8859-1, and keeps the acuse de recibo', async () => {
    const outDir = newDir()
    const zip = {
      ...htmlResponse(`${base}descargarJustificante.action`, ''),
      body: roleceReceiptZip,
    }
    const client = scriptedClient(
      ...walk(),
      htmlResponse(`${base}firmaSolicitud!firmarSolicitud`, filingReceiptHtml),
      zip,
    )
    const result = await planRoleceRegistration(
      client,
      { ...query, outDir },
      true,
      identity,
    )
    expect(result.executed).toBe(true)
    expect(result.receipt).toMatchObject({
      filed: true,
      registro: 'ROLECE2026E000000001',
      expediente: String.raw`2026\000123`,
    })
    expect(result.receipt?.files).toHaveLength(3)
    const [filing] = posts(client)
    expect(posts(client)).toHaveLength(1)
    expect(filing?.[1]?.body).toContain('Secretar%EDa')
    expect(filing?.[1]?.body).toContain('&token=onload-token&')
    const download = client.request.mock.calls.at(-1)?.[1]?.body ?? ''
    expect(download).toContain('campoXML=%3Cp%3ESecretar%EDa%3C%2Fp%3E')
    expect(download).toContain(
      'method%3AdescargaJustificante=Descargar+el+Justificante+Electr%F3nico',
    )
    expect(download).not.toContain('verJustificante')
    expect(download).not.toContain('imprimir')
  })

  it('keeps the signed document and says the outcome is unknown when the post is lost', async () => {
    const outDir = newDir()
    const client = scriptedClient(...walk())
    client.request.mockRejectedValue(new Error('socket hang up'))
    await expect(
      planRoleceRegistration(client, { ...query, outDir }, true, identity),
    ).rejects.toThrow(
      /may or may not be filed; check rolece estado.*-firmada\.xml.*socket hang up/,
    )
    expect(posts(client)).toHaveLength(1)
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    expect(readdirSync(outDir)).toEqual([
      expect.stringMatching(/-firmada\.xml$/),
    ])
  })

  it('files nothing when the signed document cannot be saved', async () => {
    const blocked = join(newDir(), 'file')
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    writeFileSync(blocked, '')
    const client = scriptedClient(...walk())
    await expect(
      planRoleceRegistration(
        client,
        { ...query, outDir: blocked },
        true,
        identity,
      ),
    ).rejects.toThrow('nothing was filed')
    expect(posts(client)).toHaveLength(0)
  })

  it('saves the files of a second run on the same day under their own names', async () => {
    const outDir = newDir()
    vi.useFakeTimers({ toFake: ['Date'] })
    for (const time of ['2026-03-02T09:00:00Z', '2026-03-02T09:05:07Z']) {
      vi.setSystemTime(new Date(time))
      const result = await planRoleceRegistration(
        scriptedClient(
          ...walk(),
          htmlResponse(`${base}firmaSolicitud!firmarSolicitud`, '<p>Error</p>'),
        ),
        { ...query, outDir },
        true,
        identity,
      )
      expect(result.receipt?.files).toHaveLength(2)
    }
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    expect(readdirSync(outDir).sort()).toEqual([
      `rolece-solicitud-${nif}-2026-03-02-100000-firmada.xml`,
      `rolece-solicitud-${nif}-2026-03-02-100000.html`,
      `rolece-solicitud-${nif}-2026-03-02-100507-firmada.xml`,
      `rolece-solicitud-${nif}-2026-03-02-100507.html`,
    ])
  })

  it('refuses a draft for another operator or a certificate of another company', async () => {
    const other = applicationDocumentXml({ nif: 'B11111111', sender, email })
    const client = scriptedClient(...walk(other))
    await expect(
      planRoleceRegistration(client, query, false, identity),
    ).rejects.toThrow('not the one planned')
    const stranger = scriptedClient(...walk())
    const alien = buildTestIdentity()
    await expect(
      planRoleceRegistration(stranger, query, false, alien),
    ).rejects.toThrow('nothing was signed')
    expect(posts(client)).toHaveLength(0)
  })

  it('refuses the ordinary application and a confirmed filing without --out', async () => {
    await expect(
      planRoleceRegistration(
        scriptedClient(
          ...roleceLoginPages(),
          ...simplifiedApplicationPages(nif, 'false'),
        ),
        query,
        false,
        identity,
      ),
    ).rejects.toThrow('only the simplified one is captured')
    const client = scriptedClient()
    await expect(
      planRoleceRegistration(client, query, true, identity),
    ).rejects.toThrow('--out is required')
    await expect(
      planRoleceRegistration(client, query, false, undefined),
    ).rejects.toThrow('needs the certificate')
    expect(client.request.mock.calls).toHaveLength(0)
  })
})
