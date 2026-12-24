import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { buildTestIdentity } from '../fixtures/buildTestIdentity'
import { buildClassicPdf } from './fixtures/buildClassicPdf'
import { testPdfBodies } from './fixtures/testPdfBodies'
import { signPdfFile } from './signPdfFile'

describe('signPdfFile', () => {
  const identity = buildTestIdentity('ANA')

  it('writes the signed copy and reports it', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'ventanilla-unica-pades-'))
    const input = join(dir, 'in.pdf')
    const output = join(dir, 'out.pdf')
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- a temporary test directory
    await writeFile(input, buildClassicPdf())
    const result = await signPdfFile(identity, {
      input,
      output,
      options: { text: 'Firmado' },
    })
    expect(result).toMatchObject({
      signer: 'ANA',
      visible: true,
      subFilter: 'ETSI.CAdES.detached',
    })
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- a temporary test directory
    expect((await readFile(output)).length).toBe(result.bytes)
  })

  it.each([
    ['a position', { rect: [36, 36, 336, 86] }, true],
    ['no stamp', {}, false],
    ['a field without area', { visible: true, field: 'F' }, false],
  ])('reports whether a stamp was drawn with %s', async (_, options, drawn) => {
    const dir = await mkdtemp(join(tmpdir(), 'ventanilla-unica-pades-'))
    const input = join(dir, 'in.pdf')
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- a temporary test directory
    await writeFile(
      input,
      buildClassicPdf([
        '<< /Type /Catalog /Pages 2 0 R /AcroForm << /Fields [4 0 R] >> >>',
        ...testPdfBodies.slice(1),
        '<< /Type /Annot /Subtype /Widget /FT /Sig /T (F) /Rect [0 0 0 0] >>',
      ]),
    )
    const result = await signPdfFile(identity, {
      input,
      output: join(dir, 'out.pdf'),
      options,
    })
    expect(result.visible).toBe(drawn)
  })

  it('never writes over a file, the original included', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'ventanilla-unica-pades-'))
    const input = join(dir, 'in.pdf')
    const original = buildClassicPdf()
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- a temporary test directory
    await writeFile(input, original)
    await expect(
      signPdfFile(identity, { input, output: input, options: {} }),
    ).rejects.toThrow(/EEXIST/)
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- a temporary test directory
    expect((await readFile(input)).equals(original)).toBe(true)
  })
})
