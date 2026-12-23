import { htmlResponse } from '../../http/fixtures/htmlResponse'
import type { HttpResponse } from '../../http/types/HttpResponse'
import type { RegistradoresNotificationItem } from '../notifications/types/RegistradoresNotificationItem'
import { registradoresJsonResponse } from './registradoresJsonResponse'
import { registradoresLoginPages } from './registradoresLoginPages'

/** Synthetic answers from the login to the first listing, acting as a subscriber account. */
export const registradoresNotificationsPages = (
  ...items: RegistradoresNotificationItem[]
): HttpResponse[] => [
  ...registradoresLoginPages().slice(0, 3),
  registradoresJsonResponse({
    usuarios: [
      {
        id: 'holder',
        nombre: 'NOMBRE',
        identificationNumber: '00000000T',
        tipo: 'ESPORADICO',
        notificacionesPendientes: 0,
      },
      {
        id: 'account',
        nombre: 'cuenta',
        identificationNumber: '00000000T',
        tipo: 'ABONADO',
        notificacionesPendientes: 1,
      },
    ],
  }),
  registradoresJsonResponse({ url: null }),
  htmlResponse(
    'https://sede.registradores.org/sede/sede-notificaciones-web/',
    '<p>app</p>',
  ),
  registradoresJsonResponse({ acceso: 'OK' }),
  registradoresJsonResponse({
    elementos: items,
    metadata: { totalPaginas: 1 },
  }),
]
