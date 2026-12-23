/** The sede's notification codes, in the words of its own web application. */
export const notificationKindNames: Readonly<Record<string, string>> = {
  NAPR: 'Notificación de asiento de presentación',
  RITDR: 'Resolución: inscripción total',
  RDEFDR: 'Resolución: defectuosa',
  RIPDR: 'Resolución: inscripción parcial',
  NOTR: 'Notificación de registro',
  NDAPR: 'Notificación de denegación de asiento de presentación',
  APR: 'Asiento de presentación',
  DAPR: 'Denegación de asiento de presentación',
  COMR: 'Comunicación desde registro',
}
