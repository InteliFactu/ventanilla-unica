import { once } from 'node:events'
import type { ClientRequest, IncomingMessage } from 'node:http'
import { request as httpsRequest } from 'node:https'

import type { CertificateIdentity } from '../certificate/types/CertificateIdentity'
import { buildRequestHeaders } from './buildRequestHeaders'
import { collectResponse } from './collectResponse'
import type { CookieJar } from './CookieJar'
import { trustedCertificateAuthorities } from './trustedCertificateAuthorities'
import type { HttpRequestOptions } from './types/HttpRequestOptions'
import type { HttpResponse } from './types/HttpResponse'

/** One HTTPS exchange with the client certificate offered to the host; redirects are the caller's. */
export const performRequest = async (
  url: string,
  identity: CertificateIdentity | undefined,
  jar: CookieJar,
  options: HttpRequestOptions,
): Promise<HttpResponse> => {
  const defaultTimeoutMs = 60_000
  const target = new URL(url)
  const body = options.form
    ? new URLSearchParams(options.form).toString()
    : options.body
  const method = options.method ?? (body === undefined ? 'GET' : 'POST')
  const req = httpsRequest({
    hostname: target.hostname,
    port: target.port === '' ? undefined : Number(target.port),
    path: target.pathname + target.search,
    method,
    // This portal emits an obsolete folded Content-Security-Policy header.
    // Keep strict parsing everywhere else, including the Cl@ve relay.
    insecureHTTPParser: target.hostname === 'garantiajuvenil.sepe.es',
    // The Cl@ve relay of the Seguridad Social often hung up on reused sockets
    // (live 2026-12-21), so each request opens its own.
    ...(target.hostname.endsWith('.seg-social.es') ? { agent: false } : {}),
    ...(identity === undefined
      ? {}
      : {
          cert: identity.cert,
          key: identity.key,
          passphrase: identity.passphrase,
        }),
    ca: [...trustedCertificateAuthorities],
    headers: buildRequestHeaders(target, jar, options, body),
    timeout: options.timeoutMs ?? defaultTimeoutMs,
  })
  let pending: ClientRequest | IncomingMessage = req
  // Destroying the response makes its reader reject; destroying only the
  // request once the headers are in would end in an error nobody awaits.
  req.on('timeout', () => {
    pending.destroy(new Error(`timeout: ${target.origin}${target.pathname}`))
  })
  // `once` below stops listening for errors when the headers arrive.
  req.on('error', () => undefined)
  if (body !== undefined) req.write(body)
  req.end()
  const [res] = (await once(req, 'response')) as [IncomingMessage]
  pending = res
  return collectResponse(res, url, jar, options.defaultCharset)
}
