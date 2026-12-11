import { htmlToText } from '../../../html/htmlToText'

/**
 * The notice the AEAT shows instead of the debt list while the holder has a
 * notification pending: the list stays locked until it is notified, by
 * opening it (comparecer) or by the ten days running out.
 */
export const parsePendingNotificationsGate = (
  html: string,
): string | undefined =>
  /\b([0-9A-Z]{9}(?: [A-ZÁÉÍÓÚÑÜ]+)+ tiene notificaciones pendientes\.)/.exec(
    htmlToText(html),
  )?.[1]
