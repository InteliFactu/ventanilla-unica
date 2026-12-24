/** Options of the AEAT commands about filings already made, notifications, writs, powers and appointments. */
export const aeatProcedureOptionNotes: Readonly<Record<string, string>> = {
  'aeat aceptar-apoderamiento id':
    'reference of the power, as `aeat apoderamientos --tipo recibidos` prints it',
  'aeat apoderamientos tipo': 'otorgados (default) or recibidos',
  'aeat aportar asunto': 'subject of the writ, up to 240 characters',
  'aeat aportar como': 'interesado, or representante of the interesado',
  'aeat aportar csv': '16-character CSV printed on the notification it answers',
  'aeat aportar tipos':
    'document type code of each document, separated by commas; 200 by default',
  'aeat baja-informativa justificante':
    'number of the return to withdraw, such as 3492026100001',
  'aeat baja-informativa modelo': 'informative return to withdraw, such as 349',
  'aeat certificado-corriente finalidad':
    'contratacion (default), subvenciones or generico',
  'aeat cita centro':
    'code of the office to book, as the list of free appointments prints it',
  'aeat cita detalle': 'what the appointment is about, up to 250 characters',
  'aeat cita email': 'e-mail address of the person; needed to book',
  'aeat cita fecha': 'day to look for, YYYY-MM-DD',
  'aeat cita hora': 'time to look for, HH:MM between 09 and 20',
  'aeat cita nif': 'NIF of the person who attends',
  'aeat cita nombre': 'name of the person who attends',
  'aeat cita postal': 'postcode to search around, five digits',
  'aeat cita servicio':
    'code of the service, C324163 (Aplazamientos) by default',
  'aeat cita telefono': 'phone of the person, 9 to 15 digits; needed to book',
  'aeat clave-contacto soporte': 'support number of the DNI, nine characters',
  'aeat comparecer id':
    'identifier of one pending notification; without it the command lists them',
  'aeat cotejo csv': 'CSV printed on the document',
  'aeat cotejo nif': 'NIF of the addressee of the document',
  'aeat declaraciones periodo':
    'period, such as 1T or 01; every period by default',
  'aeat escrito asunto': 'subject of the writ, up to 240 characters',
  'aeat escrito nif':
    'NIF of the interesado the writ is filed for as a representative',
  'aeat escrito tipos':
    'document type code of each document, separated by commas; 200 by default',
  'aeat escrito tramite': 'code of the procedure, such as GZ285',
  'aeat informativas modelo': 'informative return, such as 347',
}
