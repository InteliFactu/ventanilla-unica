/** True when the detail page still offers the apoderado's "Confirmar ... el poder recibido" action. */
export const offersPowerConfirmation = (html: string): boolean =>
  html.includes('Confirmar por parte del Apoderado el poder recibido')
