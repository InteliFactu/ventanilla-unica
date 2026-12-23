import type { RegistradoresNotificationItem } from '../notifications/types/RegistradoresNotificationItem'

/** A synthetic pending resolution, as the sede lists it. */
export const registradoresNotificationItem: RegistradoresNotificationItem = {
  id: 'pending-1',
  tramite: 'WEBT00000001',
  tipo: 'RITDR',
  estado: 'PENDIENTE',
  registro: { nombre: 'Registro Mercantil de PRUEBAS' },
  disposicion: '2026-01-02',
  caducidad: '2026-01-17',
  links: [{ rel: 'aceptacion' }, { rel: 'rechazo' }, { rel: 'self' }],
}
