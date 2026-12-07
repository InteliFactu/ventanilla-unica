import { execFileSync } from 'node:child_process'
import { X509Certificate } from 'node:crypto'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { buildTestIdentity } from '../signing/fixtures/buildTestIdentity'
import { loadCertificateIdentity } from './loadCertificateIdentity'

const passphraseVariable = 'VENTANILLA_UNICA_P12_PASSPHRASE'

/** A PKCS#12 bundle of a synthetic identity, protected by `passphrase`. */
const writeBundle = async (passphrase: string): Promise<string> => {
  const dir = await mkdtemp(join(tmpdir(), 'ventanilla-unica-p12-'))
  const identity = buildTestIdentity()
  const cert = join(dir, 'c.pem')
  const key = join(dir, 'k.pem')
  const bundle = join(dir, 'c.p12')
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  await writeFile(cert, identity.cert)
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  await writeFile(key, identity.key)
  execFileSync(
    'openssl',
    [
      'pkcs12',
      '-export',
      '-in',
      cert,
      '-inkey',
      key,
      '-out',
      bundle,
      '-passout',
      'env:TEST_P12_PASS',
    ],
    { env: { ...process.env, TEST_P12_PASS: passphrase } },
  )
  return bundle
}

describe('loadCertificateIdentity from a PKCS#12 bundle', () => {
  afterEach(() => {
    delete process.env['VENTANILLA_UNICA_P12_PASSPHRASE']
  })

  it('reads the certificate and the key with the passphrase from the environment', async () => {
    const bundle = await writeBundle('secret-test')
    process.env[passphraseVariable] = 'secret-test'
    const identity = await loadCertificateIdentity({ p12: bundle })
    expect(new X509Certificate(identity.cert).subject).toContain(
      'VENTANILLA UNICA TEST',
    )
    expect(identity.key.toString('utf8')).toContain('PRIVATE KEY')
  })

  it('names the passphrase variable when the bundle does not open', async () => {
    const bundle = await writeBundle('secret-test')
    process.env[passphraseVariable] = 'wrong'
    await expect(loadCertificateIdentity({ p12: bundle })).rejects.toThrow(
      passphraseVariable,
    )
  })

  it('prefers explicit PEM paths over a bundle', async () => {
    await expect(
      loadCertificateIdentity({
        cert: '/nonexistent/c.pem',
        key: '/nonexistent/k.pem',
        p12: 'unused',
      }),
    ).rejects.toThrow('ENOENT')
  })
})
