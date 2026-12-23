/** The sede's acting-user choice and its notifications application (a SAML service provider of its own). */
export const notificationsUrls = {
  actingUsers:
    'https://api-sede-pub-auth.registradores.org/sede-corpme-core/api/v1/usuarios-representar',
  chooseActingUser:
    'https://api-sede-pub-auth.registradores.org/sede-corpme-core/api/v1/represented/select-represented',
  api: 'https://api-sede-pub-auth.registradores.org/sede-notificaciones-core/api/v1/notificaciones',
  logout:
    'https://api-sede-pub-auth.registradores.org/sede-notificaciones-core/logout',
  /** Where the web application sends the holder to identify again before an acceptance. */
  reauthenticate:
    'https://api-sede-pub-auth.registradores.org/sede-notificaciones-core/api/v1/ui-link/end-notificacion',
} as const
