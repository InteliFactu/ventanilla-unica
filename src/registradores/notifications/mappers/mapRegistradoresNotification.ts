import type { RegistradoresNotification } from '../types/RegistradoresNotification'
import type { RegistradoresNotificationItem } from '../types/RegistradoresNotificationItem'
import { notificationKindNames } from './notificationKindNames'

/** The sede's listing entry in this library's words; what is allowed comes from its links. */
export const mapRegistradoresNotification = (
  item: RegistradoresNotificationItem,
): RegistradoresNotification => {
  const rels = new Set((item.links ?? []).map((link) => link.rel))
  return {
    id: item.id,
    procedure: item.tramite,
    kind: item.tipo,
    kindName: notificationKindNames[item.tipo],
    state: item.estado,
    registry: item.registro?.nombre,
    availableOn: item.disposicion,
    expiresOn: item.caducidad,
    title: item.descripcion?.titulo,
    message: item.descripcion?.contenido,
    reference: item.referencia,
    canAccept: item.estado === 'PENDIENTE' && rels.has('aceptacion'),
    hasContent: rels.has('contenido'),
    hasVoucher: rels.has('acuse') || rels.has('acuseFichero'),
  }
}
