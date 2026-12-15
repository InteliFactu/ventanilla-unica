/**
 * sede.registradores.org entry points. The sede runs two SAML service
 * providers behind one IdP (`sso.registradores.org`): the F5 front
 * (`api-sede-pub-auth`), where the certificate is presented, and the legacy
 * `site` application that sells the notas. The relative paths resolve
 * against `site`.
 */
export const registradoresUrls = {
  certificateLogin:
    'https://api-sede-pub-auth.registradores.org/sede-corpme-core/api/v1/ui-link/login-certificado',
  notaEntry: 'https://sede.registradores.org/site/sede/secure/mercantil/nota',
  site: 'https://sede.registradores.org/site/',
  /** The "Acceder" link of the sign-up page: it opens the `site` session with the certificate and lands on `alta/alta-abonado/noidt`. */
  abonadoEntry:
    'https://sede.registradores.org/site/logout/certificado/alta/alta-abonado',
  /** Who the sede thinks the certificate holder is, and whether already abonado. */
  userData:
    'https://api-sede-pub-auth.registradores.org/sede-corpme-core/api/v1/ui-link/user-data-v2',
  /** The API behind the Cartera Virtual application (its own SAML service provider). */
  walletApi:
    'https://api-sede-pub-auth.registradores.org/cartera-virtual-core/',
  terms:
    'https://sede.registradores.org/site/terminosycondiciones/pdf/terminos',
} as const
