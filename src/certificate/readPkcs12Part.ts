import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

/**
 * One PEM part of a PKCS#12 bundle, read with the `openssl` binary because
 * Node cannot open the RC2-40 bundles FNMT issues. OpenSSL 3 and later need
 * `-legacy` for them; LibreSSL rejects that flag but reads them without it.
 * The passphrase travels in the environment, never in the argument list.
 */
export const readPkcs12Part = async (
  path: string,
  part: readonly string[],
): Promise<Buffer> => {
  const run = promisify(execFile)
  const passin =
    process.env['VENTANILLA_UNICA_P12_PASSPHRASE'] === undefined
      ? 'pass:'
      : 'env:VENTANILLA_UNICA_P12_PASSPHRASE'
  const args = ['pkcs12', '-in', path, '-passin', passin, ...part]
  const options = { encoding: 'buffer' as const, maxBuffer: 1024 * 1024 }
  try {
    return (
      await run('openssl', ['pkcs12', '-legacy', ...args.slice(1)], options)
    ).stdout
  } catch {
    try {
      return (await run('openssl', args, options)).stdout
    } catch (error) {
      throw new Error(
        `could not open the PKCS#12 bundle ${path} with openssl: check VENTANILLA_UNICA_P12_PASSPHRASE (${error instanceof Error ? (error.message.split('\n').at(-2) ?? error.message) : String(error)})`,
        { cause: error },
      )
    }
  }
}
