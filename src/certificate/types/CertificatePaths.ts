/** Where to read the certificate from: PEM certificate and key, or a PKCS#12 bundle, each falling back to the environment. */
export type CertificatePaths = {
  readonly cert?: string | undefined
  readonly key?: string | undefined
  readonly p12?: string | undefined
}
