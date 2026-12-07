import { readFile } from 'node:fs/promises'

import { readPkcs12Part } from './readPkcs12Part'

import type { CertificateIdentity } from './types/CertificateIdentity'
import type { CertificatePaths } from './types/CertificatePaths'

/**
 * Read the certificate and key: PEM files from explicit paths, else a PKCS#12
 * bundle (`--p12` or `VENTANILLA_UNICA_P12`, passphrase in
 * `VENTANILLA_UNICA_P12_PASSPHRASE`) opened in memory with `openssl`, else
 * the `VENTANILLA_UNICA_CERT` and `VENTANILLA_UNICA_KEY` PEM files.
 */
export const loadCertificateIdentity = async (
  paths: CertificatePaths,
): Promise<CertificateIdentity> => {
  const bundle =
    paths.cert || paths.key
      ? undefined
      : (paths.p12 ?? process.env['VENTANILLA_UNICA_P12'])
  if (bundle)
    return {
      cert: await readPkcs12Part(bundle, ['-nokeys', '-clcerts']),
      key: await readPkcs12Part(bundle, ['-nocerts', '-nodes']),
    }
  const certPath = paths.cert ?? process.env['VENTANILLA_UNICA_CERT']
  const keyPath = paths.key ?? process.env['VENTANILLA_UNICA_KEY']
  if (!certPath || !keyPath)
    throw new Error(
      'certificate required: pass --cert and --key or --p12, or set VENTANILLA_UNICA_CERT and VENTANILLA_UNICA_KEY or VENTANILLA_UNICA_P12',
    )
  // The paths are the holder's own, given on the command line or in the
  // environment: reading them is the feature, not an injection surface.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const cert = await readFile(certPath)
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  const key = await readFile(keyPath)
  return {
    cert,
    key,
    passphrase: process.env['VENTANILLA_UNICA_KEY_PASSPHRASE'],
  }
}
