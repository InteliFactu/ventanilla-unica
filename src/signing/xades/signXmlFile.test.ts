/* eslint-disable security/detect-non-literal-fs-filename -- every path is a fixture or one this test built under its own temp dir */
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { buildTestIdentity } from '../fixtures/buildTestIdentity'
import { signXmlFile } from './signXmlFile'

describe('signXmlFile', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ventanilla-unica-sign-'))
  const input = join(dir, 'factura.xml')
  writeFileSync(input, '<Facturae/>')
  const identity = buildTestIdentity()

  it('signs enveloped with the Facturae policy and reports it', async () => {
    const output = join(dir, 'factura.xsig')
    const result = await signXmlFile(
      { input, output, mode: 'enveloped', policy: 'facturae' },
      identity,
    )
    const written = readFileSync(output)
    expect(result).toMatchObject({
      out: output,
      mode: 'enveloped',
      policy: 'facturae',
      bytes: written.length,
      signer: 'CN=VENTANILLA UNICA TEST',
      notes: [],
    })
    const text = written.toString()
    expect(text).toContain('politica_de_firma_formato_facturae')
    expect(text).toContain('<xades:ClaimedRole>emisor</xades:ClaimedRole>')
    expect(text).toContain('<ds:RSAKeyValue>')
    expect(text).not.toContain('REC-xml-c14n-20010315"></ds:Transform>')
    expect(text.match(/xmlenc#sha512/g)).toHaveLength(4)
  })

  it('references the input by file name when detached', async () => {
    const output = join(dir, 'factura.detached.xsig')
    const result = await signXmlFile(
      { input, output, mode: 'detached', policy: 'ninguna' },
      identity,
    )
    expect(readFileSync(output, 'utf8')).toContain('URI="factura.xml"')
    expect(result.notes).toHaveLength(1)
    expect(readFileSync(output, 'utf8')).not.toContain('SignaturePolicy')
  })

  it.each(['facturae', 'ninguna'] as const)(
    'refuses a second signature (%s) that would break the one of a signed invoice',
    async (policy) => {
      const signed = join(dir, `signed-${policy}.xml`)
      await signXmlFile(
        { input, output: signed, mode: 'enveloped', policy: 'facturae' },
        identity,
      )
      const output = join(dir, `again-${policy}.xml`)
      await expect(
        signXmlFile(
          { input: signed, output, mode: 'enveloped', policy },
          identity,
        ),
      ).rejects.toThrow(/already (contains|carries) a signature/)
      expect(existsSync(output)).toBe(false)
    },
  )

  it('adds a second signature beside one that leaves others out', async () => {
    const signed = join(dir, 'cosign-1.xml')
    const output = join(dir, 'cosign-2.xml')
    const options = { mode: 'enveloped', policy: 'ninguna' } as const
    await signXmlFile({ input, output: signed, ...options }, identity)
    await signXmlFile({ input: signed, output, ...options }, identity)
    expect(readFileSync(output, 'utf8').match(/<ds:Signature /g)).toHaveLength(
      2,
    )
  })
})
